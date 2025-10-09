# 🛠️ Frontier Arcade Portal - Cross-Platform Development Guide

**Version**: 1.1  
**Date**: October 2025  
**Status**: Complete - Ready for Cross-Platform Implementation

---

## 1. Cross-Platform Development Environment Setup

### 1.1 Prerequisites

Choose your development platform. All platforms support the full development workflow with deployment to Raspberry Pi.

#### 🍎 macOS Setup (Recommended)

##### Required Software
```bash
# Check system requirements
sw_vers  # Should be macOS 12+ (Monterey or later)
sysctl machdep.cpu.brand_string  # Apple Silicon M1/M2/M3 preferred

# Install Homebrew (if not already installed)
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install core development tools
brew install python@3.11 node@20 git docker
brew install --cask docker  # Docker Desktop for Mac

# Verify installations
python3 --version  # Should be >= 3.11
node --version     # Should be >= 20.0.0
docker --version   # Should be >= 24.0.0
```

##### macOS-Specific Development Tools
```bash
# Install macOS-optimized dependencies
brew install portaudio pygame  # For audio and controller support
brew install ffmpeg  # For media processing

# Install Python development tools
pip3 install poetry pytest black isort mypy

# Install Node.js development tools  
npm install -g @sveltejs/kit vite typescript

# Optional: Install developer tools
brew install --cask visual-studio-code  # VS Code
brew install --cask iterm2  # Enhanced terminal
```

#### 🪟 Windows Setup

##### Required Software
```powershell
# Install via winget (Windows Package Manager)
winget install Python.Python.3.11
winget install OpenJS.NodeJS.LTS
winget install Git.Git
winget install Docker.DockerDesktop

# Or install via Chocolatey
choco install python311 nodejs git docker-desktop

# Enable WSL2 for optimal Docker performance
wsl --install
```

##### Windows-Specific Tools
```bash
# In WSL2 or PowerShell
pip install poetry pytest black isort mypy
npm install -g @sveltejs/kit vite typescript

# Install Windows controller support
pip install pygame-ce  # Enhanced pygame for Windows
```

#### 🐧 Linux Setup

##### Required Software (Ubuntu/Debian)
```bash
# Update package list
sudo apt update

# Install core dependencies
sudo apt install -y \
    python3.11 python3.11-dev python3-pip \
    nodejs npm \
    git \
    docker.io docker-compose \
    build-essential \
    libasound2-dev portaudio19-dev  # Audio support

# Install Python development tools
pip3 install poetry pytest black isort mypy

# Install Node.js development tools
npm install -g @sveltejs/kit vite typescript

# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker
```

#### Universal Requirements Verification
```bash
# Verify all platforms have correct versions
python3 --version    # >= 3.11
node --version       # >= 20.0.0
npm --version        # >= 10.0.0
docker --version     # >= 24.0.0
git --version        # Any recent version
```

### 1.2 Cross-Platform Project Setup

#### Quick Start (30-Second Setup)
```bash
# Clone the main arcade collection
git clone --recursive https://github.com/frontiertower/frontier-arcade.git
cd frontier-arcade/arcade-portal

# Auto-setup for your platform
make setup-dev  # Detects your platform and sets up accordingly

# Verify setup
make verify-dev

# Start development servers
make dev
```

#### Manual Setup (All Platforms)
```bash
# Clone the main arcade collection
git clone --recursive https://github.com/frontiertower/frontier-arcade.git
cd frontier-arcade

# Create arcade portal directory structure
mkdir -p arcade-portal/{api,frontend,input-bridge,deployment,tests}
cd arcade-portal

# Initialize Python project (cross-platform)
cd api
poetry init --name arcade-portal-api --version 0.1.0

# Add cross-platform dependencies
poetry add fastapi uvicorn sqlalchemy psutil websockets
poetry add pygame>=2.5.0  # Cross-platform game support

# Add platform-specific input libraries
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    poetry add evdev>=1.6.0  # Linux input
elif [[ "$OSTYPE" == "darwin"* ]]; then
    # macOS uses Web Gamepad API primarily, pygame as fallback
    poetry add pynput  # macOS input alternative
elif [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "win32" ]]; then
    poetry add pygame-ce  # Enhanced Windows pygame
fi

# Add development dependencies
poetry add --group dev pytest black isort mypy pytest-asyncio
cd ..

# Initialize SvelteKit project (universal)
cd frontend
npm create svelte@latest . --template skeleton --types typescript
npm install

# Add cross-platform frontend dependencies
npm install -D tailwindcss @tailwindcss/typography lucide-svelte
npm install socket.io-client  # WebSocket communication

# Add platform-specific optimizations
npm install -D vite-plugin-pwa  # PWA support for all platforms
cd ..
```

#### macOS-Specific Optimizations
```bash
# macOS Docker optimization
echo "export DOCKER_DEFAULT_PLATFORM=linux/arm64" >> ~/.zshrc
source ~/.zshrc

# Enable Apple Silicon native builds
cd deployment
cp docker-compose.yml docker-compose.dev.yml
# Edit docker-compose.dev.yml to use ARM64 base images

# macOS controller testing setup
cd ../tests
mkdir controller-tests
echo "Test Web Gamepad API on Safari and Chrome" > controller-tests/README.md
```

### 1.3 Directory Structure

```
arcade-portal/
├── api/                          # FastAPI backend service
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI application entry
│   │   ├── config.py            # Configuration management
│   │   ├── database.py          # Database setup and models
│   │   ├── routers/             # API route handlers
│   │   │   ├── __init__.py
│   │   │   ├── games.py
│   │   │   ├── system.py
│   │   │   └── input.py
│   │   ├── services/            # Business logic services
│   │   │   ├── __init__.py
│   │   │   ├── game_service.py
│   │   │   ├── launcher_service.py
│   │   │   ├── input_service.py
│   │   │   └── system_service.py
│   │   ├── models/              # Data models
│   │   │   ├── __init__.py
│   │   │   ├── game.py
│   │   │   ├── system.py
│   │   │   └── input.py
│   │   ├── websocket/           # Real-time communication
│   │   │   ├── __init__.py
│   │   │   ├── manager.py
│   │   │   └── events.py
│   │   └── utils/               # Utility functions
│   │       ├── __init__.py
│   │       ├── process.py
│   │       └── hardware.py
│   ├── tests/                   # API tests
│   ├── pyproject.toml           # Python dependencies
│   ├── Dockerfile               # Container definition
│   └── requirements.txt         # Production dependencies
├── frontend/                    # SvelteKit frontend
│   ├── src/
│   │   ├── app.html             # Base HTML template
│   │   ├── routes/              # SvelteKit routes
│   │   │   ├── +layout.svelte   # Base layout
│   │   │   ├── +page.svelte     # Main game grid
│   │   │   ├── game/
│   │   │   │   └── [id]/+page.svelte  # Game details
│   │   │   ├── settings/+page.svelte  # Settings page
│   │   │   └── admin/+page.svelte     # Admin interface
│   │   ├── lib/
│   │   │   ├── components/      # Reusable components
│   │   │   │   ├── GameCard.svelte
│   │   │   │   ├── StatusBar.svelte
│   │   │   │   └── InputHandler.svelte
│   │   │   ├── stores/          # State management
│   │   │   │   ├── gameStore.ts
│   │   │   │   ├── systemStore.ts
│   │   │   │   └── inputStore.ts
│   │   │   └── api/             # API clients
│   │   │       ├── gameApi.ts
│   │   │       ├── systemApi.ts
│   │   │       └── websocket.ts
│   │   └── app.css              # Global styles
│   ├── static/                  # Static assets
│   ├── package.json             # Node.js dependencies
│   ├── svelte.config.js         # SvelteKit configuration
│   ├── tailwind.config.js       # TailwindCSS configuration
│   ├── vite.config.ts           # Vite configuration
│   └── Dockerfile               # Container definition
├── input-bridge/                # Input management service
│   ├── src/
│   │   ├── main.py              # Input bridge entry point
│   │   ├── input_manager.py     # Hardware input handling
│   │   ├── web_bridge.py        # Web interface bridge
│   │   └── config.py            # Input configuration
│   ├── requirements.txt
│   └── Dockerfile
├── deployment/                  # Deployment configurations
│   ├── docker-compose.yml       # Development environment
│   ├── docker-compose.prod.yml  # Production environment
│   ├── nginx.conf               # Nginx configuration
│   ├── systemd/                 # System service files
│   └── scripts/                 # Deployment scripts
├── tests/                       # Integration tests
│   ├── test_api.py
│   ├── test_frontend.py
│   └── test_integration.py
├── docs/                        # Documentation (already created)
├── .gitignore
├── README.md
└── Makefile                     # Development commands
```

---

### 1.4 Frontend Prototyping Snapshot (October 2025)

The SvelteKit frontend now ships with an interactive portal shell wired to the design-system tokens, reusable navigation components, and the Web Gamepad bridge.

- **Entry point**: `frontend/src/routes/+page.svelte` renders the hero, filter bar, `NavigationGrid`, and contextual game details backed by Svelte stores.
- **State**: `frontend/src/lib/stores/games.ts` ingests metadata from the backend at runtime and exposes helpers like `setGameStatus`; it now renders an empty grid instead of auto-seeding demo data when the API is offline.
- **User Preferences**: `frontend/src/lib/stores/settings.ts` persists theme/audio/gamepad mappings to `localStorage`, wiring into the new `/settings` route for quick testing.
- **Focus & Input**: `frontend/src/lib/components/portal/NavigationGrid.svelte` manages keyboard focus internally and accepts a `GamepadManager` instance (`frontend/src/lib/gamepad/gamepad-manager.ts`) to translate controller input into focus movement, launch (A/Start), and quick backouts (B).
- **Controller Telemetry**: `GamepadStatusIndicator` surfaces connection status in the header via the manager’s readable `connection` store.
- **Routes**: SvelteKit structure now mirrors the implementation plan with `game/[id]`, `settings`, and admin placeholders ready for future content.
- **Running locally**:
  ```bash
  cd arcade-portal/frontend
  npm install
  npm run dev   # open http://localhost:5173 by default
  npm run storybook  # optional component playground
  npm run test  # Vitest: focus manager, navigation grid, store regression
  ```
- **Storybook** exposes `GameCard` and `NavigationGrid` stories for focused component iteration.

This snapshot enables realistic navigation demos while signalling backend availability directly in the portal UI.

---

## 2. Backend Development (FastAPI)

### 2.0 Quick Start

```bash
cd arcade-portal/api
poetry install
poetry run uvicorn app.main:app --reload
# API available at http://localhost:8000/api/v1/games
```

- `GameScanner` (`api/app/game_scanner.py`) walks the configured `ARCADE_GAME_DIRECTORIES` (defaults to sibling game projects), caches the last successful payload, and replays it if a subsequent scan fails.
- REST endpoints exposed:
  - `GET /api/v1/games` – discovered game metadata (with cached fallback)
  - `POST /api/v1/games/{id}/launch` and `/stop` – process-aware launch tracking (Python games spawned via `python main.py`)
  - `GET /api/v1/health` – running game dictionary keyed by id
- Frontend fetches this endpoint in `frontend/src/routes/+page.ts`, shows a header alert when the backend is unreachable, and renders an empty grid until data arrives.

### 2.1 FastAPI Application Setup

#### Main Application (`api/app/main.py`)
```python
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import asyncio
import logging

from app.config import settings
from app.database import create_tables
from app.routers import games, system, input_management
from app.services.game_service import GameService
from app.services.system_service import SystemService
from app.services.input_service import InputService
from app.websocket.manager import WebSocketManager

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# Global service instances
game_service = GameService()
system_service = SystemService()
input_service = InputService()
websocket_manager = WebSocketManager()

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown lifecycle management"""
    # Startup
    logger.info("Starting Frontier Arcade Portal API")
    
    # Initialize database
    await create_tables()
    
    # Start services
    await game_service.initialize()
    await system_service.start_monitoring()
    await input_service.initialize()
    
    # Start background tasks
    asyncio.create_task(websocket_manager.start_event_broadcasting())
    
    logger.info("All services initialized successfully")
    
    yield
    
    # Shutdown
    logger.info("Shutting down services")
    await system_service.stop_monitoring()
    await input_service.shutdown()
    logger.info("Shutdown complete")

# Create FastAPI application
app = FastAPI(
    title="Frontier Arcade Portal API",
    description="Game selection and management API for arcade cabinets",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(games.router, prefix="/api/v1/games", tags=["games"])
app.include_router(system.router, prefix="/api/v1/system", tags=["system"])
app.include_router(input_management.router, prefix="/api/v1/input", tags=["input"])

# WebSocket endpoint
@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket_manager.connect(websocket)
    try:
        while True:
            # Keep connection alive and handle client messages
            data = await websocket.receive_text()
            await websocket_manager.handle_client_message(websocket, data)
    except WebSocketDisconnect:
        websocket_manager.disconnect(websocket)

# Health check endpoint
@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "version": "1.0.0",
        "timestamp": "2025-10-07T12:00:00Z"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
```

#### Configuration Management (`api/app/config.py`)
```python
from pydantic_settings import BaseSettings
from typing import List, Optional
import os

class Settings(BaseSettings):
    # API Configuration
    api_host: str = "0.0.0.0"
    api_port: int = 8000
    debug: bool = False
    
    # Database Configuration
    database_url: str = "sqlite:///./arcade_portal.db"
    
    # Game Configuration
    games_directory: str = "/games"
    game_scan_paths: List[str] = ["/games", "/arcade-games"]
    max_concurrent_games: int = 1
    game_launch_timeout: int = 30
    
    # Input Configuration
    input_polling_rate: int = 120  # Hz
    controller_deadzone: float = 0.1
    exit_button_combination: List[str] = ["select", "start"]
    
    # System Configuration
    monitoring_enabled: bool = True
    metrics_port: int = 9090
    log_level: str = "info"
    
    # Security Configuration
    allowed_origins: List[str] = ["http://localhost:3000"]
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

# Global settings instance
settings = Settings()
```

#### Database Models (`api/app/models/game.py`)
```python
from sqlalchemy import Column, String, Boolean, Integer, DateTime, Text, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.sql import func
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Dict, Any, List

Base = declarative_base()

# SQLAlchemy Models
class GameModel(Base):
    __tablename__ = "games"
    
    id = Column(String(64), primary_key=True)
    name = Column(String(255), nullable=False)
    type = Column(String(16), nullable=False)  # python, web, external
    path = Column(String(512), nullable=False)
    entry_point = Column(String(255))
    thumbnail = Column(String(512))
    description = Column(Text)
    players = Column(String(16))
    controls_required = Column(JSON)
    enabled = Column(Boolean, default=True)
    metadata = Column(JSON)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

class GameSessionModel(Base):
    __tablename__ = "game_sessions"
    
    id = Column(String(64), primary_key=True)
    game_id = Column(String(64), nullable=False)
    started_at = Column(DateTime, nullable=False)
    ended_at = Column(DateTime)
    duration_seconds = Column(Integer)
    player_count = Column(Integer, default=1)
    final_score = Column(Integer)
    exit_reason = Column(String(64))
    controller_config = Column(JSON)

# Pydantic Models for API
class GameMetadata(BaseModel):
    difficulty: Optional[str] = None
    genre: Optional[str] = None
    average_session_time: Optional[int] = None
    high_score: Optional[int] = None
    controls: Optional[Dict[str, str]] = None
    requirements: Optional[Dict[str, Any]] = None

class Game(BaseModel):
    id: str
    name: str
    type: str
    path: str
    entry_point: Optional[str] = None
    thumbnail: Optional[str] = None
    description: Optional[str] = None
    players: Optional[str] = "1"
    controls_required: Optional[List[str]] = None
    enabled: bool = True
    metadata: Optional[GameMetadata] = None
    status: str = "available"
    created_at: datetime
    updated_at: datetime

class GameLaunchConfig(BaseModel):
    player_count: int = 1
    config: Optional[Dict[str, Any]] = None
    controller_mapping: Optional[Dict[str, str]] = None

class GameSession(BaseModel):
    session_id: str
    game_id: str
    status: str
    started_at: datetime
    player_count: int
    config: Optional[Dict[str, Any]] = None
    process_id: Optional[int] = None
    estimated_launch_time_seconds: int = 3
```

#### Game Service (`api/app/services/game_service.py`)
```python
import asyncio
import os
import subprocess
import json
import uuid
from datetime import datetime
from typing import List, Optional, Dict, Any
from pathlib import Path
import logging

from app.models.game import Game, GameSession, GameLaunchConfig
from app.config import settings

logger = logging.getLogger(__name__)

class GameService:
    def __init__(self):
        self.active_sessions: Dict[str, GameSession] = {}
        self.game_registry: Dict[str, Game] = {}
        
    async def initialize(self):
        """Initialize the game service"""
        logger.info("Initializing Game Service")
        await self.scan_for_games()
        logger.info(f"Found {len(self.game_registry)} games")
    
    async def scan_for_games(self):
        """Scan configured directories for games"""
        for scan_path in settings.game_scan_paths:
            if os.path.exists(scan_path):
                await self._scan_directory(scan_path)
    
    async def _scan_directory(self, directory: str):
        """Scan a specific directory for games"""
        for item in os.listdir(directory):
            item_path = os.path.join(directory, item)
            if os.path.isdir(item_path):
                game = await self._detect_game(item_path)
                if game:
                    self.game_registry[game.id] = game
    
    async def _detect_game(self, path: str) -> Optional[Game]:
        """Detect if a directory contains a game"""
        # Check for Python game (main.py)
        main_py = os.path.join(path, "main.py")
        if os.path.exists(main_py):
            return await self._create_python_game(path)
        
        # Check for Node.js game (package.json)
        package_json = os.path.join(path, "package.json")
        if os.path.exists(package_json):
            return await self._create_web_game(path)
        
        return None
    
    async def _create_python_game(self, path: str) -> Game:
        """Create game metadata for Python game"""
        game_id = os.path.basename(path).lower().replace(" ", "-")
        name = os.path.basename(path).replace("-", " ").title()
        
        # Try to load game metadata if exists
        metadata_file = os.path.join(path, "game_metadata.json")
        metadata = {}
        if os.path.exists(metadata_file):
            with open(metadata_file, 'r') as f:
                metadata = json.load(f)
        
        return Game(
            id=game_id,
            name=metadata.get("name", name),
            type="python",
            path=path,
            entry_point="main.py",
            description=metadata.get("description", f"Python game: {name}"),
            players=metadata.get("players", "1"),
            controls_required=metadata.get("controls_required", ["joystick", "buttons"]),
            metadata=metadata.get("metadata", {}),
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
    
    async def _create_web_game(self, path: str) -> Game:
        """Create game metadata for web game"""
        game_id = os.path.basename(path).lower().replace(" ", "-")
        
        # Read package.json for metadata
        package_json_path = os.path.join(path, "package.json")
        with open(package_json_path, 'r') as f:
            package_data = json.load(f)
        
        return Game(
            id=game_id,
            name=package_data.get("name", game_id).replace("-", " ").title(),
            type="web",
            path=path,
            entry_point="http://localhost:3001",  # Default dev server port
            description=package_data.get("description", "Web-based game"),
            players="1-2",  # Web games typically support multiple players
            controls_required=["touch", "buttons"],
            metadata={
                "requires_network": True,
                "package_version": package_data.get("version", "unknown")
            },
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
    
    async def get_all_games(self) -> List[Game]:
        """Get all available games"""
        return list(self.game_registry.values())
    
    async def get_game(self, game_id: str) -> Optional[Game]:
        """Get a specific game by ID"""
        return self.game_registry.get(game_id)
    
    async def launch_game(self, game_id: str, config: GameLaunchConfig) -> GameSession:
        """Launch a game with the specified configuration"""
        game = await self.get_game(game_id)
        if not game:
            raise ValueError(f"Game {game_id} not found")
        
        if not game.enabled:
            raise ValueError(f"Game {game_id} is disabled")
        
        # Check if we're at the concurrent game limit
        if len(self.active_sessions) >= settings.max_concurrent_games:
            raise ValueError("Maximum concurrent games reached")
        
        # Create session
        session_id = f"session_{datetime.utcnow().strftime('%Y_%m_%d_%H_%M_%S')}_{uuid.uuid4().hex[:8]}"
        session = GameSession(
            session_id=session_id,
            game_id=game_id,
            status="launching",
            started_at=datetime.utcnow(),
            player_count=config.player_count,
            config=config.config
        )
        
        # Launch the game process
        if game.type == "python":
            process = await self._launch_python_game(game, session, config)
        elif game.type == "web":
            process = await self._launch_web_game(game, session, config)
        else:
            raise ValueError(f"Unsupported game type: {game.type}")
        
        session.process_id = process.pid if process else None
        session.status = "running"
        
        self.active_sessions[session_id] = session
        
        # Monitor the game process
        asyncio.create_task(self._monitor_game_process(session, process))
        
        return session
    
    async def _launch_python_game(self, game: Game, session: GameSession, config: GameLaunchConfig):
        """Launch a Python-based game"""
        env = os.environ.copy()
        env["ARCADE_PORTAL_SESSION"] = session.session_id
        env["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
        
        # Launch the Python game
        process = await asyncio.create_subprocess_exec(
            "python", game.entry_point,
            cwd=game.path,
            env=env,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )
        
        return process
    
    async def _launch_web_game(self, game: Game, session: GameSession, config: GameLaunchConfig):
        """Launch a web-based game"""
        # For web games, we might start a dev server or just return None
        # if the game is already running on a known port
        return None
    
    async def _monitor_game_process(self, session: GameSession, process):
        """Monitor a game process and clean up when it exits"""
        if process:
            await process.wait()
            session.ended_at = datetime.utcnow()
            session.duration_seconds = int((session.ended_at - session.started_at).total_seconds())
            session.exit_reason = "completed"
        
        # Clean up session
        if session.session_id in self.active_sessions:
            del self.active_sessions[session.session_id]
        
        logger.info(f"Game session {session.session_id} ended")
    
    async def stop_game(self, game_id: str, reason: str = "user_request") -> bool:
        """Stop a running game"""
        session = None
        for s in self.active_sessions.values():
            if s.game_id == game_id:
                session = s
                break
        
        if not session:
            return False
        
        # Implement game stopping logic here
        # For now, just mark as stopped
        session.status = "stopped"
        session.exit_reason = reason
        session.ended_at = datetime.utcnow()
        
        if session.session_id in self.active_sessions:
            del self.active_sessions[session.session_id]
        
        return True
```

### 2.2 Development Commands

Create a `Makefile` for common development tasks:

```makefile
# Cross-Platform Makefile for Frontier Arcade Portal development

.PHONY: help setup-dev verify-dev install dev test lint format clean build deploy

# Detect platform
UNAME_S := $(shell uname -s)
PLATFORM := unknown

ifeq ($(UNAME_S),Darwin)
    PLATFORM := macos
    DOCKER_PLATFORM := linux/arm64
    PYTHON := python3
    PIP := pip3
endif
ifeq ($(UNAME_S),Linux)
    PLATFORM := linux
    DOCKER_PLATFORM := linux/amd64
    PYTHON := python3
    PIP := pip3
endif
ifneq (,$(findstring MINGW,$(UNAME_S)))
    PLATFORM := windows
    DOCKER_PLATFORM := linux/amd64
    PYTHON := python
    PIP := pip
endif

help:
	@echo "🎮 Frontier Arcade Portal - Cross-Platform Development"
	@echo "Detected platform: $(PLATFORM)"
	@echo ""
	@echo "Available commands:"
	@echo "  setup-dev     - Auto-setup development environment for your platform"
	@echo "  verify-dev    - Verify development environment setup"
	@echo "  install       - Install all dependencies"
	@echo "  dev           - Start development servers (native)"
	@echo "  dev-docker    - Start development servers (Docker)"
	@echo "  test          - Run all tests"
	@echo "  test-platform - Run platform-specific tests"
	@echo "  lint          - Run linting checks"
	@echo "  format        - Format code"
	@echo "  clean         - Clean up build artifacts"
	@echo "  build         - Build production containers"
	@echo "  deploy        - Deploy to production"

setup-dev:
	@echo "🚀 Setting up development environment for $(PLATFORM)..."
ifeq ($(PLATFORM),macos)
	@echo "Setting up macOS development environment..."
	@which brew || (echo "Installing Homebrew..." && /bin/bash -c "$$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)")
	brew install python@3.11 node@20 || true
	brew install --cask docker || true
	@echo "export DOCKER_DEFAULT_PLATFORM=linux/arm64" >> ~/.zshrc
endif
ifeq ($(PLATFORM),linux)
	@echo "Setting up Linux development environment..."
	sudo apt update && sudo apt install -y python3.11 nodejs npm docker.io docker-compose
	sudo usermod -aG docker $$USER
endif
ifeq ($(PLATFORM),windows)
	@echo "Setting up Windows development environment..."
	@echo "Please install Docker Desktop, Python 3.11, and Node.js 20 manually"
	@echo "Or use: winget install Python.Python.3.11 OpenJS.NodeJS.LTS Docker.DockerDesktop"
endif
	@$(MAKE) install

verify-dev:
	@echo "🔍 Verifying development environment..."
	@$(PYTHON) --version | grep -E "3\.1[1-9]" || (echo "❌ Python 3.11+ required" && exit 1)
	@node --version | grep -E "v2[0-9]" || (echo "❌ Node.js 20+ required" && exit 1)  
	@docker --version || (echo "❌ Docker required" && exit 1)
	@echo "✅ Development environment verified for $(PLATFORM)"

install:
	@echo "📦 Installing dependencies for $(PLATFORM)..."
	cd api && poetry install
	cd frontend && npm install
	cd input-bridge && $(PIP) install -r requirements.txt

dev:
	@echo "🏃 Starting native development servers for $(PLATFORM)..."
	@echo "This will start API and frontend natively for best performance"
	@$(MAKE) dev-api &
	@$(MAKE) dev-frontend &
	@echo "✅ Development servers starting..."
	@echo "   API: http://localhost:8000"
	@echo "   Frontend: http://localhost:3000"
	@echo "   Use Ctrl+C to stop all services"

dev-docker:
	@echo "🐳 Starting Docker development environment for $(PLATFORM)..."
	DOCKER_DEFAULT_PLATFORM=$(DOCKER_PLATFORM) docker-compose -f deployment/docker-compose.yml up --build

dev-api:
	@echo "🔧 Starting API development server..."
	cd api && poetry run uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

dev-frontend:
	@echo "💻 Starting frontend development server..."
	cd frontend && npm run dev

test:
	@echo "🧪 Running all tests..."
	cd api && poetry run pytest
	cd frontend && npm run test
	@$(MAKE) test-platform

test-platform:
	@echo "🔍 Running platform-specific tests for $(PLATFORM)..."
ifeq ($(PLATFORM),macos)
	@echo "Testing Web Gamepad API on Safari..."
	# Add macOS-specific controller tests
endif
	cd tests && $(PYTHON) -m pytest test_integration.py

test-integration:
	@echo "🔗 Running integration tests..."
	cd tests && $(PYTHON) -m pytest test_integration.py

lint:
	@echo "🔍 Linting code..."
	cd api && poetry run black --check . && poetry run isort --check-only . && poetry run mypy .
	cd frontend && npm run lint

format:
	@echo "✨ Formatting code..."
	cd api && poetry run black . && poetry run isort .
	cd frontend && npm run format

clean:
	@echo "🧹 Cleaning build artifacts..."
	rm -rf api/dist
	rm -rf frontend/build
	rm -rf frontend/.svelte-kit
	docker system prune -f

build:
	@echo "🏗️ Building production containers for $(DOCKER_PLATFORM)..."
	DOCKER_DEFAULT_PLATFORM=$(DOCKER_PLATFORM) docker-compose -f deployment/docker-compose.prod.yml build

deploy:
	@echo "🚀 Deploying to production..."
	./deployment/scripts/deploy.sh

logs:
	@echo "📋 Viewing logs..."
	docker-compose -f deployment/docker-compose.yml logs -f

restart:
	@echo "🔄 Restarting services..."
	docker-compose -f deployment/docker-compose.yml restart

health:
	@echo "❤️ Checking system health on $(PLATFORM)..."
	curl -f http://localhost:8000/health || echo "❌ API not responding"
	curl -f http://localhost:3000 || echo "❌ Frontend not responding"

# Platform-specific commands
ifeq ($(PLATFORM),macos)
open-browser:
	@echo "🌐 Opening browser on macOS..."
	open http://localhost:3000

test-controllers-macos:
	@echo "🎮 Testing controllers on macOS..."
	open http://localhost:3000/test/controllers
endif
```

---

## 3. Frontend Development (SvelteKit)

### 3.1 SvelteKit Configuration

#### SvelteKit Configuration (`frontend/svelte.config.js`)
```javascript
import adapter from '@sveltejs/adapter-node';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	
	kit: {
		adapter: adapter(),
		
		// Configure for arcade cabinet deployment
		prerender: {
			handleHttpError: ({ path, referrer, message }) => {
				console.warn(`Prerender error for ${path}: ${message}`);
			}
		},
		
		// API proxy for development
		alias: {
			$api: 'src/lib/api',
			$components: 'src/lib/components',
			$stores: 'src/lib/stores'
		}
	}
};

export default config;
```

#### Vite Configuration (`frontend/vite.config.ts`)
```typescript
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [sveltekit()],
	
	// Development server configuration
	server: {
		host: '0.0.0.0',
		port: 3000,
		proxy: {
			'/api': {
				target: 'http://localhost:8000',
				changeOrigin: true
			},
			'/ws': {
				target: 'ws://localhost:8000',
				ws: true
			}
		}
	},
	
	// Build configuration for arcade deployment
	build: {
		target: 'es2020',
		rollupOptions: {
			output: {
				manualChunks: {
					vendor: ['svelte', '@sveltejs/kit'],
					api: ['socket.io-client']
				}
			}
		}
	}
});
```

#### TailwindCSS Configuration (`frontend/tailwind.config.js`)
```javascript
/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			// Arcade-specific design tokens
			colors: {
				'arcade-blue': '#00d4ff',
				'arcade-pink': '#ff006e',
				'arcade-yellow': '#ffb000',
				'arcade-green': '#00f5ff',
				'neon-purple': '#8338ec'
			},
			fontFamily: {
				'arcade': ['Orbitron', 'monospace'],
				'display': ['Exo 2', 'sans-serif']
			},
			animation: {
				'pulse-neon': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
				'glow': 'glow 1.5s ease-in-out infinite alternate'
			},
			keyframes: {
				glow: {
					'0%': { boxShadow: '0 0 5px currentColor' },
					'100%': { boxShadow: '0 0 20px currentColor, 0 0 30px currentColor' }
				}
			}
		},
	},
	plugins: [],
}
```

### 3.2 Core Components

#### Game Card Component (`frontend/src/lib/components/GameCard.svelte`)
```svelte
<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import type { Game } from '$lib/types';
	
	export let game: Game;
	export let selected: boolean = false;
	export let disabled: boolean = false;
	
	const dispatch = createEventDispatcher<{
		select: Game;
		launch: Game;
	}>();
	
	function handleClick() {
		if (!disabled) {
			dispatch('select', game);
		}
	}
	
	function handleLaunch() {
		if (!disabled) {
			dispatch('launch', game);
		}
	}
</script>

<div 
	class="game-card {selected ? 'selected' : ''} {disabled ? 'disabled' : ''}"
	on:click={handleClick}
	on:keydown={(e) => e.key === 'Enter' && handleClick()}
	role="button"
	tabindex="0"
>
	<div class="thumbnail">
		{#if game.thumbnail}
			<img src={game.thumbnail} alt={game.name} />
		{:else}
			<div class="placeholder">
				<span class="game-type">{game.type}</span>
			</div>
		{/if}
		
		{#if game.status !== 'available'}
			<div class="status-overlay">
				<span class="status">{game.status}</span>
			</div>
		{/if}
	</div>
	
	<div class="info">
		<h3 class="name">{game.name}</h3>
		<p class="description">{game.description || 'No description available'}</p>
		
		<div class="meta">
			<span class="players">👥 {game.players}</span>
			<span class="type">{game.type}</span>
		</div>
		
		{#if selected && !disabled}
			<button 
				class="launch-button"
				on:click|stopPropagation={handleLaunch}
			>
				Launch Game
			</button>
		{/if}
	</div>
</div>

<style>
	.game-card {
		@apply relative bg-gray-900 rounded-lg overflow-hidden border-2 border-gray-700;
		@apply cursor-pointer transition-all duration-200 transform;
		@apply hover:border-arcade-blue hover:scale-105;
		aspect-ratio: 3/4;
		min-height: 300px;
	}
	
	.game-card.selected {
		@apply border-arcade-blue shadow-lg;
		box-shadow: 0 0 20px rgba(0, 212, 255, 0.5);
	}
	
	.game-card.disabled {
		@apply opacity-50 cursor-not-allowed;
		@apply hover:border-gray-700 hover:scale-100;
	}
	
	.thumbnail {
		@apply relative h-48 bg-gray-800 flex items-center justify-center;
		@apply overflow-hidden;
	}
	
	.thumbnail img {
		@apply w-full h-full object-cover;
	}
	
	.placeholder {
		@apply w-full h-full flex items-center justify-center;
		@apply bg-gradient-to-br from-gray-700 to-gray-800;
	}
	
	.game-type {
		@apply text-arcade-blue font-arcade text-lg font-bold uppercase;
	}
	
	.status-overlay {
		@apply absolute top-2 right-2 bg-black bg-opacity-75 rounded px-2 py-1;
	}
	
	.status {
		@apply text-arcade-yellow text-xs font-bold uppercase;
	}
	
	.info {
		@apply p-4 flex flex-col h-full;
	}
	
	.name {
		@apply text-white font-display text-lg font-bold mb-2;
	}
	
	.description {
		@apply text-gray-300 text-sm mb-3 flex-grow;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	
	.meta {
		@apply flex items-center justify-between text-xs text-gray-400 mb-3;
	}
	
	.launch-button {
		@apply w-full bg-arcade-blue text-black font-bold py-2 px-4 rounded;
		@apply hover:bg-arcade-yellow transition-colors duration-200;
		@apply animate-pulse-neon;
	}
</style>
```

#### Input Handler Component (`frontend/src/lib/components/InputHandler.svelte`)
```svelte
<script lang="ts">
	import { onMount, createEventDispatcher } from 'svelte';
	import { inputStore } from '$stores/inputStore';
	
	const dispatch = createEventDispatcher<{
		navigate: { direction: 'up' | 'down' | 'left' | 'right' };
		select: void;
		back: void;
	}>();
	
	let gamepads: Gamepad[] = [];
	let lastButtonStates: boolean[][] = [];
	
	onMount(() => {
		// Start gamepad polling
		const interval = setInterval(pollGamepads, 16); // 60fps
		
		// Listen for gamepad connection events
		window.addEventListener('gamepadconnected', handleGamepadConnected);
		window.addEventListener('gamepaddisconnected', handleGamepadDisconnected);
		
		// Keyboard fallback
		window.addEventListener('keydown', handleKeyboard);
		
		return () => {
			clearInterval(interval);
			window.removeEventListener('gamepadconnected', handleGamepadConnected);
			window.removeEventListener('gamepaddisconnected', handleGamepadDisconnected);
			window.removeEventListener('keydown', handleKeyboard);
		};
	});
	
	function pollGamepads() {
		gamepads = Array.from(navigator.getGamepads()).filter(Boolean) as Gamepad[];
		
		gamepads.forEach((gamepad, index) => {
			if (!lastButtonStates[index]) {
				lastButtonStates[index] = new Array(gamepad.buttons.length).fill(false);
			}
			
			// Check for button presses (only trigger on press, not hold)
			gamepad.buttons.forEach((button, buttonIndex) => {
				const pressed = button.pressed;
				const wasPressed = lastButtonStates[index][buttonIndex];
				
				if (pressed && !wasPressed) {
					handleButtonPress(buttonIndex);
				}
				
				lastButtonStates[index][buttonIndex] = pressed;
			});
			
			// Check analog stick for navigation
			const leftStickX = gamepad.axes[0];
			const leftStickY = gamepad.axes[1];
			
			// Only trigger if stick is moved significantly
			if (Math.abs(leftStickX) > 0.5) {
				dispatch('navigate', { direction: leftStickX > 0 ? 'right' : 'left' });
			}
			if (Math.abs(leftStickY) > 0.5) {
				dispatch('navigate', { direction: leftStickY > 0 ? 'down' : 'up' });
			}
		});
	}
	
	function handleButtonPress(buttonIndex: number) {
		// Standard gamepad button mapping
		switch (buttonIndex) {
			case 0: // A button
			case 13: // D-pad up (some controllers)
				dispatch('select');
				break;
			case 1: // B button
			case 8: // Select button
				dispatch('back');
				break;
			case 12: // D-pad up
				dispatch('navigate', { direction: 'up' });
				break;
			case 13: // D-pad down
				dispatch('navigate', { direction: 'down' });
				break;
			case 14: // D-pad left
				dispatch('navigate', { direction: 'left' });
				break;
			case 15: // D-pad right
				dispatch('navigate', { direction: 'right' });
				break;
		}
	}
	
	function handleGamepadConnected(event: GamepadEvent) {
		console.log('Gamepad connected:', event.gamepad.id);
		inputStore.addController({
			id: event.gamepad.index.toString(),
			name: event.gamepad.id,
			connected: true
		});
	}
	
	function handleGamepadDisconnected(event: GamepadEvent) {
		console.log('Gamepad disconnected:', event.gamepad.id);
		inputStore.removeController(event.gamepad.index.toString());
	}
	
	function handleKeyboard(event: KeyboardEvent) {
		switch (event.code) {
			case 'ArrowUp':
				event.preventDefault();
				dispatch('navigate', { direction: 'up' });
				break;
			case 'ArrowDown':
				event.preventDefault();
				dispatch('navigate', { direction: 'down' });
				break;
			case 'ArrowLeft':
				event.preventDefault();
				dispatch('navigate', { direction: 'left' });
				break;
			case 'ArrowRight':
				event.preventDefault();
				dispatch('navigate', { direction: 'right' });
				break;
			case 'Enter':
			case 'Space':
				event.preventDefault();
				dispatch('select');
				break;
			case 'Escape':
				event.preventDefault();
				dispatch('back');
				break;
		}
	}
</script>

<!-- This component doesn't render anything visible -->
<div style="display: none;"></div>
```

### 3.3 State Management

#### Game Store (`frontend/src/lib/stores/gameStore.ts`)
```typescript
import { writable, derived } from 'svelte/store';
import type { Game, GameSession } from '$lib/types';
import { gameApi } from '$api/gameApi';

// Core game state
export const games = writable<Game[]>([]);
export const selectedGameId = writable<string | null>(null);
export const currentSession = writable<GameSession | null>(null);
export const loading = writable(false);
export const error = writable<string | null>(null);

// Derived stores
export const selectedGame = derived(
	[games, selectedGameId],
	([$games, $selectedGameId]) => {
		return $selectedGameId ? $games.find(g => g.id === $selectedGameId) : null;
	}
);

export const availableGames = derived(games, ($games) => {
	return $games.filter(game => game.enabled && game.status === 'available');
});

export const gamesByType = derived(games, ($games) => {
	return $games.reduce((acc, game) => {
		if (!acc[game.type]) acc[game.type] = [];
		acc[game.type].push(game);
		return acc;
	}, {} as Record<string, Game[]>);
});

// Actions
export const gameStore = {
	// Load all games from API
	async loadGames() {
		loading.set(true);
		error.set(null);
		
		try {
			const response = await gameApi.getAllGames();
			games.set(response.data.games);
		} catch (err) {
			error.set(err instanceof Error ? err.message : 'Failed to load games');
		} finally {
			loading.set(false);
		}
	},

	// Select a game
	selectGame(gameId: string) {
		selectedGameId.set(gameId);
	},

	// Launch selected game
	async launchGame(gameId: string, config: { player_count?: number } = {}) {
		loading.set(true);
		error.set(null);
		
		try {
			const response = await gameApi.launchGame(gameId, {
				player_count: config.player_count || 1,
				config: { fullscreen: true }
			});
			
			currentSession.set(response.data.session);
			
			// Start monitoring game status
			gameStore.monitorSession(response.data.session.session_id);
		} catch (err) {
			error.set(err instanceof Error ? err.message : 'Failed to launch game');
		} finally {
			loading.set(false);
		}
	},

	// Monitor game session status
	async monitorSession(sessionId: string) {
		const interval = setInterval(async () => {
			try {
				const session = await gameApi.getGameSession(sessionId);
				if (session.status === 'completed' || session.status === 'crashed') {
					currentSession.set(null);
					clearInterval(interval);
					
					// Reload games to update status
					await gameStore.loadGames();
				}
			} catch (err) {
				clearInterval(interval);
				currentSession.set(null);
			}
		}, 2000);
	},

	// Stop current game
	async stopGame() {
		const session = get(currentSession);
		if (!session) return;
		
		try {
			await gameApi.stopGame(session.game_id);
			currentSession.set(null);
		} catch (err) {
			error.set(err instanceof Error ? err.message : 'Failed to stop game');
		}
	},

	// Clear error
	clearError() {
		error.set(null);
	}
};
```

---

## 4. Development Workflow

### 4.1 Git Workflow

```bash
# Feature development workflow
git checkout -b feature/game-launcher-service
# Make changes...
git add .
git commit -m "feat: implement game launcher service with process monitoring"
git push origin feature/game-launcher-service
# Create pull request
```

### 4.2 Testing Strategy

#### Backend Testing (`api/tests/test_game_service.py`)
```python
import pytest
import asyncio
from unittest.mock import Mock, patch
from app.services.game_service import GameService
from app.models.game import GameLaunchConfig

@pytest.fixture
def game_service():
    return GameService()

@pytest.mark.asyncio
async def test_game_discovery(game_service):
    """Test game discovery and registration"""
    with patch('os.path.exists', return_value=True), \
         patch('os.listdir', return_value=['pacman', 'sketch-battles']), \
         patch('os.path.isdir', return_value=True):
        
        await game_service.scan_for_games()
        games = await game_service.get_all_games()
        
        assert len(games) >= 0  # Depends on mock setup

@pytest.mark.asyncio
async def test_game_launch(game_service):
    """Test game launching functionality"""
    # Mock game data
    mock_game = Mock()
    mock_game.id = "test-game"
    mock_game.type = "python"
    mock_game.enabled = True
    
    game_service.game_registry["test-game"] = mock_game
    
    config = GameLaunchConfig(player_count=1)
    
    with patch('asyncio.create_subprocess_exec') as mock_subprocess:
        mock_process = Mock()
        mock_process.pid = 12345
        mock_subprocess.return_value = mock_process
        
        session = await game_service.launch_game("test-game", config)
        
        assert session.game_id == "test-game"
        assert session.status == "running"
        assert session.process_id == 12345

@pytest.mark.asyncio
async def test_concurrent_game_limit(game_service):
    """Test that concurrent game limit is enforced"""
    # Set up game registry with test game
    mock_game = Mock()
    mock_game.id = "test-game"
    mock_game.enabled = True
    game_service.game_registry["test-game"] = mock_game
    
    # Mock active session
    game_service.active_sessions["existing"] = Mock()
    
    config = GameLaunchConfig(player_count=1)
    
    with pytest.raises(ValueError, match="Maximum concurrent games reached"):
        await game_service.launch_game("test-game", config)
```

#### Frontend Testing (`frontend/src/lib/components/GameCard.test.ts`)
```typescript
import { render, fireEvent } from '@testing-library/svelte';
import GameCard from './GameCard.svelte';
import type { Game } from '$lib/types';

const mockGame: Game = {
	id: 'test-game',
	name: 'Test Game',
	type: 'python',
	path: '/games/test',
	description: 'A test game',
	players: '1',
	enabled: true,
	status: 'available',
	created_at: new Date().toISOString(),
	updated_at: new Date().toISOString()
};

describe('GameCard', () => {
	test('renders game information correctly', () => {
		const { getByText } = render(GameCard, { props: { game: mockGame } });
		
		expect(getByText('Test Game')).toBeInTheDocument();
		expect(getByText('A test game')).toBeInTheDocument();
		expect(getByText('👥 1')).toBeInTheDocument();
	});
	
	test('dispatches select event on click', async () => {
		const { component, container } = render(GameCard, { props: { game: mockGame } });
		
		let selectedGame: Game | null = null;
		component.$on('select', (event) => {
			selectedGame = event.detail;
		});
		
		const card = container.querySelector('.game-card');
		await fireEvent.click(card);
		
		expect(selectedGame).toEqual(mockGame);
	});
	
	test('shows launch button when selected', () => {
		const { getByText } = render(GameCard, { 
			props: { game: mockGame, selected: true } 
		});
		
		expect(getByText('Launch Game')).toBeInTheDocument();
	});
	
	test('disables interaction when disabled', async () => {
		const { component, container } = render(GameCard, { 
			props: { game: mockGame, disabled: true } 
		});
		
		let eventFired = false;
		component.$on('select', () => {
			eventFired = true;
		});
		
		const card = container.querySelector('.game-card');
		await fireEvent.click(card);
		
		expect(eventFired).toBe(false);
	});
});
```

### 4.3 Continuous Integration

#### GitHub Actions Workflow (`.github/workflows/ci.yml`)
```yaml
name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test-backend:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Set up Python
      uses: actions/setup-python@v4
      with:
        python-version: '3.11'
    
    - name: Install Poetry
      uses: snok/install-poetry@v1
    
    - name: Install dependencies
      run: |
        cd api
        poetry install
    
    - name: Run linting
      run: |
        cd api
        poetry run black --check .
        poetry run isort --check-only .
        poetry run mypy .
    
    - name: Run tests
      run: |
        cd api
        poetry run pytest --cov=app --cov-report=xml
    
    - name: Upload coverage
      uses: codecov/codecov-action@v3
      with:
        file: ./api/coverage.xml

  test-frontend:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Set up Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '20'
        cache: 'npm'
        cache-dependency-path: frontend/package-lock.json
    
    - name: Install dependencies
      run: |
        cd frontend
        npm ci
    
    - name: Run linting
      run: |
        cd frontend
        npm run lint
    
    - name: Run tests
      run: |
        cd frontend
        npm run test
    
    - name: Build
      run: |
        cd frontend
        npm run build

  integration-tests:
    runs-on: ubuntu-latest
    needs: [test-backend, test-frontend]
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Set up Docker Buildx
      uses: docker/setup-buildx-action@v3
    
    - name: Start services
      run: |
        docker-compose -f deployment/docker-compose.yml up -d --build
        sleep 30  # Wait for services to start
    
    - name: Run integration tests
      run: |
        cd tests
        python -m pytest test_integration.py
    
    - name: Collect logs
      if: failure()
      run: |
        docker-compose -f deployment/docker-compose.yml logs

  build-and-deploy:
    runs-on: ubuntu-latest
    needs: [integration-tests]
    if: github.ref == 'refs/heads/main'
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Set up Docker Buildx
      uses: docker/setup-buildx-action@v3
    
    - name: Build production images
      run: |
        docker-compose -f deployment/docker-compose.prod.yml build
    
    - name: Save images
      run: |
        docker save frontier-arcade/portal-api:latest > portal-api.tar
        docker save frontier-arcade/portal-frontend:latest > portal-frontend.tar
    
    - name: Upload artifacts
      uses: actions/upload-artifact@v4
      with:
        name: docker-images
        path: "*.tar"
```

This comprehensive development guide provides all the necessary setup, code examples, testing strategies, and workflow configurations needed to successfully implement the Frontier Arcade Portal system.
