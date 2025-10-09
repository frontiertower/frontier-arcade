"""Service layer for managing game lifecycle."""

from __future__ import annotations

import asyncio
import os
import subprocess
import sys
from typing import Dict, Iterable, Optional

from .models import Game, GameType


class GameManager:
    """Manage launching and stopping arcade games."""

    def __init__(self) -> None:
        self._processes: Dict[str, Optional[subprocess.Popen]] = {}

    def cleanup(self) -> None:
        finished = [game_id for game_id, process in self._processes.items() if process and process.poll() is not None]
        for game_id in finished:
            self._processes.pop(game_id, None)

    async def launch(self, game: Game) -> bool:
        self.cleanup()

        existing = self._processes.get(game.id)
        if existing is not None and existing.poll() is None:
            return False

        command = game.metadata.launch_command
        if command is None:
            if game.type == GameType.python:
                command = [sys.executable, "main.py"]
            else:
                command = None  # Assume web runtime handles it externally.

        if command:
            try:
                process = subprocess.Popen(
                    command,
                    cwd=str(game.path),
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                    env=self._build_env(game),
                )
            except (FileNotFoundError, OSError):
                return False
            self._processes[game.id] = process
        else:
            # No local process required (e.g., hosted web game).
            self._processes[game.id] = None

        return True

    async def stop(self, game_id: str) -> bool:
        process = self._processes.get(game_id)
        if game_id not in self._processes:
            return False

        if process is None:
            self._processes.pop(game_id, None)
            return True

        if process.poll() is not None:
            self._processes.pop(game_id, None)
            return True

        process.terminate()
        try:
            await asyncio.to_thread(process.wait, 5.0)
        except subprocess.TimeoutExpired:
            process.kill()
            await asyncio.to_thread(process.wait)
        finally:
            self._processes.pop(game_id, None)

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
        return env
