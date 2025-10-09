"""Domain models shared by the API."""

from __future__ import annotations

from enum import Enum
from pathlib import Path
from typing import List, Optional

from pydantic import BaseModel, Field


class GameType(str, Enum):
    python = "python"
    web = "web"


class GameStatus(str, Enum):
    available = "available"
    playing = "playing"
    unavailable = "unavailable"
    loading = "loading"


class GameMetadata(BaseModel):
    players: Optional[str] = Field(default=None, description="Player count, e.g. '1-2'")
    controls: Optional[List[str]] = Field(default=None, description="Required controls")
    genre: Optional[str] = Field(default=None, description="Game genre")
    difficulty: Optional[str] = Field(default=None, description="Difficulty level")
    port: Optional[int] = Field(default=None, description="Web game port for iframe")
    icon: Optional[str] = Field(default=None, description="Icon URL or path")
    screenshot: Optional[str] = Field(default=None, description="Screenshot path")
    launch_command: Optional[List[str]] = Field(default=None, description="Command to launch the game")
    extra: dict = Field(default_factory=dict, description="Free-form metadata")


class Game(BaseModel):
    id: str
    title: str
    description: str
    type: GameType
    path: Path
    metadata: GameMetadata
    status: GameStatus = GameStatus.available

    class Config:
        json_encoders = {
            Path: lambda value: str(value),
        }


class GameListResponse(BaseModel):
    games: List[Game]
    cached: bool = False
    cached_at: Optional[str] = None
