"""FastAPI application entry point."""

from __future__ import annotations

from typing import List

from fastapi import FastAPI, HTTPException, Query, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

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
        try:
            cpu_percent = psutil.cpu_percent(interval=None)
            memory_percent = psutil.virtual_memory().percent
        except Exception:
            cpu_percent = None
            memory_percent = None

        return {
            "status": "ok",
            "cached_at": cached_at.isoformat() if cached_at else None,
            "running_games": manager.running_games(),
            "system": {
                "cpu_percent": cpu_percent,
                "memory_percent": memory_percent,
            },
        }

    return app


app = create_app()
