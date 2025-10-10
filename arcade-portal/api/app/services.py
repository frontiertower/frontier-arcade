"""Service layer for managing game lifecycle."""

from __future__ import annotations

import asyncio
import os
import subprocess
import sys
from typing import Dict, Iterable, List, Optional

from .models import Game, GameType
from .process_manager import ProcessManager, ProcessInfo

try:
    import psutil  # type: ignore
except ImportError:
    psutil = None


class GameManager:
    """Manage launching and stopping arcade games with advanced process monitoring."""

    def __init__(self) -> None:
        self._processes: Dict[str, Optional[subprocess.Popen]] = {}
        self.process_manager = ProcessManager()
        self._monitoring_started = False

    def cleanup(self) -> None:
        finished = [game_id for game_id, process in self._processes.items() if process and process.poll() is not None]
        for game_id in finished:
            self._processes.pop(game_id, None)

    async def launch(self, game: Game) -> bool:
        # Start monitoring on first launch
        if not self._monitoring_started:
            await self.process_manager.start_monitoring()
            self._monitoring_started = True

        self.cleanup()

        existing = self._processes.get(game.id)
        if existing is not None and existing.poll() is None:
            return False

        command = game.metadata.launch_command
        if command is None:
            if game.type == GameType.python:
                # Use python3 from PATH, not sys.executable (which is the API's venv)
                # Games may have their own dependencies or use system Python
                command = ["python3", "main.py"]
            else:
                command = None  # Assume web runtime handles it externally.

        if command:
            # Create logs directory if it doesn't exist
            log_dir = os.path.join(os.path.dirname(__file__), "../../logs")
            os.makedirs(log_dir, exist_ok=True)
            stderr_log = open(os.path.join(log_dir, f"{game.id}.stderr.log"), "a")

            try:
                process = subprocess.Popen(
                    command,
                    cwd=str(game.path),
                    stdout=subprocess.DEVNULL,
                    stderr=stderr_log,
                    env=self._build_env(game),
                )
            except (FileNotFoundError, OSError):
                stderr_log.close()
                return False

            # Wait briefly to detect immediate crashes
            await asyncio.sleep(0.3)
            if process.poll() is not None:
                # Process crashed immediately
                stderr_log.close()
                return False

            self._processes[game.id] = process

            # Register with ProcessManager for monitoring
            psutil_process = None
            if psutil and process.pid:
                try:
                    psutil_process = psutil.Process(process.pid)
                except:
                    pass

            self.process_manager.register_process(game, process.pid, psutil_process)
        else:
            # No local process required (e.g., hosted web game).
            self._processes[game.id] = None
            # Still register with ProcessManager but with no PID
            self.process_manager.register_process(game, None)

        return True

    async def stop(self, game_id: str) -> bool:
        process = self._processes.get(game_id)
        if game_id not in self._processes:
            return False

        if process is None:
            self._processes.pop(game_id, None)
            self.process_manager.unregister_process(game_id)
            return True

        if process.poll() is not None:
            self._processes.pop(game_id, None)
            self.process_manager.unregister_process(game_id)
            return True

        process.terminate()
        try:
            await asyncio.to_thread(process.wait, 5.0)
        except subprocess.TimeoutExpired:
            process.kill()
            await asyncio.to_thread(process.wait)
        finally:
            self._processes.pop(game_id, None)
            self.process_manager.unregister_process(game_id)

        return True

    async def stop_all(self) -> None:
        await asyncio.gather(*(self.stop(game_id) for game_id in list(self._processes.keys())), return_exceptions=True)

    def running_games(self) -> Dict[str, Dict[str, Optional[int]]]:
        self.cleanup()
        running: Dict[str, Dict[str, Optional[int]]] = {}
        for game_id, process in self._processes.items():
            if process is None:
                running[game_id] = {"type": "web", "pid": None}
            elif process.poll() is None:
                running[game_id] = {"type": "python", "pid": process.pid}
        return running

    def sync_available(self, available: Iterable[Game]) -> None:
        valid_ids = {game.id for game in available}
        to_remove = [game_id for game_id in self._processes if game_id not in valid_ids]
        for game_id in to_remove:
            process = self._processes.pop(game_id)
            if process and process.poll() is None:
                process.terminate()

    def _build_env(self, game: Game) -> Dict[str, str]:
        env = os.environ.copy()
        env["FRONTIER_GAME_ID"] = game.id
        env["FRONTIER_GAME_TITLE"] = game.title
        env["FRONTIER_GAME_TYPE"] = game.type.value

        # Configure SDL for headless pygame (no display/audio hardware)
        # This prevents pygame from crashing when DISPLAY is not available
        env["SDL_VIDEODRIVER"] = "dummy"
        env["SDL_AUDIODRIVER"] = "dummy"

        return env

    def get_process_info(self, game_id: str) -> Optional[ProcessInfo]:
        """Get detailed process information for a game."""
        return self.process_manager.get_process_info(game_id)

    def get_all_process_info(self) -> List[ProcessInfo]:
        """Get detailed process information for all games."""
        return self.process_manager.get_all_processes()

    def get_system_metrics(self) -> Dict:
        """Get overall system metrics."""
        return self.process_manager.get_system_metrics()
