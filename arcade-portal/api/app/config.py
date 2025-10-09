"""Application configuration."""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import List

from pydantic import Field, field_validator, ValidationInfo
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Runtime configuration for the API service."""

    base_dir: Path = Field(default_factory=lambda: Path(__file__).resolve().parent.parent.parent.parent)
    game_directories: List[Path] = Field(default_factory=list)
    allow_origins: List[str] = Field(default_factory=lambda: ["http://localhost:3000", "http://localhost:5173"])

    @field_validator("game_directories", mode="before")
    @classmethod
    def parse_game_dirs(cls, value: List[str] | str | None, info: ValidationInfo) -> List[Path]:
        if not value or value == "":
            # default to sibling projects in the repository for local dev
            base_dir: Path = info.data.get("base_dir") or Path.cwd()
            # Return the parent directory that contains all game directories
            return [base_dir] if base_dir.exists() else []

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
