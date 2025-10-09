"""FastAPI application entry point."""

from __future__ import annotations

import asyncio
import json
from typing import List

from fastapi import FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sse_starlette.sse import EventSourceResponse

from .config import Settings, get_settings
from .game_scanner import GameScanner
from .models import Game, GameListResponse
from .services import GameManager
from datetime import datetime

try:
    import psutil  # type: ignore
except ImportError:  # pragma: no cover
    psutil = None


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()

    app = FastAPI(
        title="Frontier Arcade Portal API",
        version="0.1.0",
        description="Backend services for the Frontier Arcade Portal",
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allow_origins,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    scanner = GameScanner(settings.game_directories)
    manager = GameManager()

    @app.get("/api/v1/games", response_model=GameListResponse)
    async def list_games(
        cached: bool = Query(False, description="Return cached metadata without scanning"),
        force: bool = Query(False, description="Force a full rescan of game directories"),
    ) -> JSONResponse:
        from_cache = False
        games: List[Game]

        if cached:
            games = scanner.cached()
            from_cache = True
        else:
            try:
                games = await scanner.scan(use_cache=True, force=force)
            except Exception:
                games = scanner.cached()
                from_cache = True

        manager.sync_available(games)
        cached_at = scanner.cached_timestamp()

        payload = GameListResponse(
            games=games,
            cached=from_cache,
            cached_at=cached_at.isoformat() if cached_at else None,
        )
        return JSONResponse(content=payload.model_dump())

    @app.get("/api/v1/games/{game_id}", response_model=Game)
    async def get_game(game_id: str) -> Game:
        try:
            game = await scanner.get_game(game_id)
        except Exception:
            game = next((g for g in scanner.cached() if g.id == game_id), None)
        if not game:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Game not found")
        return game

    @app.post("/api/v1/games/{game_id}/launch")
    async def launch_game(game_id: str):
        game = await scanner.get_game(game_id)
        if not game:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Game not found")

        success = await manager.launch(game)
        if not success:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Game already running")
        return {"status": "launching"}

    @app.post("/api/v1/games/{game_id}/stop")
    async def stop_game(game_id: str):
        success = await manager.stop(game_id)
        if not success:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Game not running")
        return {"status": "stopped"}

    @app.get("/api/v1/health")
    async def health_check():
        cached_at = scanner.cached_timestamp()
        system_metrics = manager.get_system_metrics()

        # Fallback to basic psutil if ProcessManager metrics not available
        if not system_metrics:
            try:
                cpu_percent = psutil.cpu_percent(interval=None)
                memory_percent = psutil.virtual_memory().percent
            except Exception:
                cpu_percent = None
                memory_percent = None

            system_metrics = {
                "cpu_percent": cpu_percent,
                "memory_percent": memory_percent,
            }

        return {
            "status": "ok",
            "cached_at": cached_at.isoformat() if cached_at else None,
            "running_games": manager.running_games(),
            "system": system_metrics,
        }

    @app.get("/api/v1/metrics")
    async def get_metrics():
        """Get detailed system and process metrics."""
        system_metrics = manager.get_system_metrics()
        process_info = manager.get_all_process_info()

        # Convert ProcessInfo objects to dicts
        processes = []
        for proc in process_info:
            processes.append({
                "game_id": proc.game_id,
                "game_title": proc.game_title,
                "pid": proc.pid,
                "start_time": proc.start_time.isoformat(),
                "crash_count": proc.crash_count,
                "last_crash": proc.last_crash.isoformat() if proc.last_crash else None,
                "cpu_percent": proc.cpu_percent,
                "memory_mb": proc.memory_mb,
                "status": proc.status,
            })

        return {
            "system": system_metrics,
            "processes": processes,
        }

    @app.get("/api/v1/games/{game_id}/metrics")
    async def get_game_metrics(game_id: str):
        """Get detailed metrics for a specific game."""
        process_info = manager.get_process_info(game_id)

        if not process_info:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No running process found for this game"
            )

        return {
            "game_id": process_info.game_id,
            "game_title": process_info.game_title,
            "pid": process_info.pid,
            "start_time": process_info.start_time.isoformat(),
            "crash_count": process_info.crash_count,
            "last_crash": process_info.last_crash.isoformat() if process_info.last_crash else None,
            "cpu_percent": process_info.cpu_percent,
            "memory_mb": process_info.memory_mb,
            "status": process_info.status,
        }

    @app.get("/api/v1/stream/metrics")
    async def stream_metrics():
        """Stream real-time system and process metrics via Server-Sent Events."""

        async def event_generator():
            """Generate metric events every 2 seconds."""
            try:
                while True:
                    # Get current metrics
                    system_metrics = manager.get_system_metrics()
                    process_info = manager.get_all_process_info()

                    # Convert ProcessInfo objects to dicts
                    processes = []
                    for proc in process_info:
                        processes.append({
                            "game_id": proc.game_id,
                            "game_title": proc.game_title,
                            "pid": proc.pid,
                            "start_time": proc.start_time.isoformat(),
                            "crash_count": proc.crash_count,
                            "last_crash": proc.last_crash.isoformat() if proc.last_crash else None,
                            "cpu_percent": proc.cpu_percent,
                            "memory_mb": proc.memory_mb,
                            "status": proc.status,
                        })

                    # Build event data
                    data = {
                        "system": system_metrics,
                        "processes": processes,
                        "running_games": manager.running_games(),
                        "timestamp": datetime.now().isoformat(),
                    }

                    # Add alerts for critical conditions
                    alerts = []
                    if system_metrics.get("memory_percent", 0) > 90:
                        alerts.append({
                            "level": "critical",
                            "message": f"System memory usage critical: {system_metrics['memory_percent']:.1f}%"
                        })
                    if system_metrics.get("cpu_percent", 0) > 90:
                        alerts.append({
                            "level": "warning",
                            "message": f"High CPU usage: {system_metrics['cpu_percent']:.1f}%"
                        })
                    if system_metrics.get("disk_percent", 0) > 90:
                        alerts.append({
                            "level": "critical",
                            "message": f"Low disk space: {system_metrics['disk_percent']:.1f}% used"
                        })

                    # Check for crashed games
                    for proc in process_info:
                        if proc.crash_count > 0:
                            alerts.append({
                                "level": "error",
                                "message": f"{proc.game_title} has crashed {proc.crash_count} times"
                            })

                    data["alerts"] = alerts

                    yield {
                        "event": "metrics",
                        "data": json.dumps(data)
                    }

                    await asyncio.sleep(2)  # Update every 2 seconds

            except asyncio.CancelledError:
                # Client disconnected
                pass

        return EventSourceResponse(event_generator())

    return app


app = create_app()
