"""Application configuration."""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic import BaseSettings, Field, validator


class Settings(BaseSettings):
    """Runtime configuration for the API service."""

    base_dir: Path = Field(default_factory=lambda: Path(__file__).resolve().parent.parent.parent)
    game_directories: List[Path] = Field(default_factory=list)
    allow_origins: List[str] = Field(default_factory=lambda: ["http://localhost:3000", "http://localhost:5173"])

    @validator("game_directories", pre=True)
    def parse_game_dirs(cls, value: List[str] | str | None, values: dict) -> List[Path]:
        if value is None or value == "":
            # default to sibling projects in the repository for local dev
            base_dir: Path = values.get("base_dir") or Path.cwd()
            defaults = [
                base_dir / "pacman",
                base_dir / "DinoBlasterRunner",
                base_dir / "Tower-Madness",
                base_dir / "SketchBattles",
            ]
            return [path for path in defaults if path.exists()]

        if isinstance(value, str):
            entries = [entry.strip() for entry in value.split(":") if entry.strip()]
        else:
            entries = list(value)

        paths = [Path(entry).expanduser().resolve() for entry in entries]
        return [path for path in paths if path.exists()]


@lru_cache()
def get_settings() -> Settings:
    """Retrieve cached settings instance."""

    return Settings()
