"""Filesystem discovery for arcade games."""

from __future__ import annotations

import json
from datetime import datetime, timezone
from pathlib import Path
from typing import Iterable, List, Optional

from .models import Game, GameMetadata, GameStatus, GameType


class GameScanner:
    """Scan configured directories for arcade games and metadata."""

    def __init__(self, directories: Iterable[Path]) -> None:
        self.directories = [path for path in directories if path.exists()]
        self._cache: List[Game] = []
        self._cache_at: Optional[datetime] = None

    async def scan(self, *, use_cache: bool = True, force: bool = False) -> List[Game]:
        """Discover games across configured directories."""

        if force:
            use_cache = False

        games: List[Game] = []
        try:
            for base_dir in self.directories:
                if not base_dir.exists():
                    continue
                for entry in base_dir.iterdir():
                    if not entry.is_dir():
                        continue
                    # Skip the arcade-portal itself
                    if entry.name.lower() == 'arcade-portal':
                        continue
                    game = await self._analyze_directory(entry)
                    if game:
                        games.append(game)
        except Exception:
            if use_cache and self._cache:
                return self._cache
            raise

        if games:
            self._cache = games
            self._cache_at = datetime.now(timezone.utc)
        return games or self._cache

    async def _analyze_directory(self, directory: Path) -> Optional[Game]:
        python_entry = directory / "main.py"
        package_entry = directory / "package.json"

        metadata = await self._load_metadata(directory)

        if python_entry.exists():
            return Game(
                id=self._generate_id(directory),
                title=metadata.extra.get("name") or directory.name.replace("_", " ").title(),
                description=metadata.extra.get("description") or "Arcade cabinet Python game",
                type=GameType.python,
                path=directory,
                metadata=metadata,
                status=GameStatus.available,
            )

        if package_entry.exists():
            return Game(
                id=self._generate_id(directory),
                title=metadata.extra.get("name") or directory.name.replace("_", " ").title(),
                description=metadata.extra.get("description") or "Web-based arcade experience",
                type=GameType.web,
                path=directory,
                metadata=metadata,
                status=GameStatus.available,
            )

        return None

    async def _load_metadata(self, directory: Path) -> GameMetadata:
        metadata_file = directory / "game_metadata.json"
        data: dict = {}
        if metadata_file.exists():
            try:
                data = json.loads(metadata_file.read_text())
            except json.JSONDecodeError:
                data = {}

        players = data.get("players")
        controls = data.get("controls_required") or data.get("controls")
        genre = data.get("metadata", {}).get("genre") if isinstance(data.get("metadata"), dict) else data.get("genre")
        difficulty = data.get("metadata", {}).get("difficulty") if isinstance(data.get("metadata"), dict) else data.get("difficulty")

        launch_command_raw = data.get("launch_command")
        if isinstance(launch_command_raw, str):
            launch_command = launch_command_raw.strip().split()
        elif isinstance(launch_command_raw, list):
            launch_command = [str(item) for item in launch_command_raw]
        else:
            launch_command = None

        metadata = GameMetadata(
            players=players,
            controls=controls,
            genre=genre,
            difficulty=difficulty,
            port=data.get("port"),
            icon=data.get("icon"),
            screenshot=data.get("screenshot"),
             launch_command=launch_command,
            extra=data,
        )
        return metadata

    def _generate_id(self, directory: Path) -> str:
        return directory.name.lower().replace(" ", "-")

    async def get_game(self, game_id: str) -> Optional[Game]:
        games = await self.scan()
        return next((game for game in games if game.id == game_id), None)

    def cached(self) -> List[Game]:
        return list(self._cache)

    def cached_timestamp(self) -> Optional[datetime]:
        return self._cache_at
