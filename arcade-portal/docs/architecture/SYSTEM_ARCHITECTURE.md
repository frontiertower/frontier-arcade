# 🏗️ Frontier Arcade Portal - System Architecture

**Version**: 1.1  
**Date**: October 2025  
**Status**: Cross-Platform Design Complete - Ready for Implementation

---

## 1. Architecture Overview

### 1.1 System Vision

The Frontier Arcade Portal employs a modern, microservices-inspired architecture designed for cross-platform development and arcade cabinet deployment. The system balances web technology advantages (rich UI, rapid development, cross-platform compatibility) with native system integration requirements (hardware control, process management).

**Development Philosophy**: Develop anywhere (macOS, Windows, Linux), deploy to arcade cabinets (Raspberry Pi)

### 1.2 Design Principles

- **Cross-Platform Development First**: Native development experience on all major platforms
- **Hybrid Web-Native Architecture**: Web frontend with native backend services
- **Universal Input Strategy**: Web Gamepad API primary, platform-specific fallbacks
- **Event-Driven Communication**: Async messaging between components
- **Process Isolation**: Games run as isolated processes for stability
- **Fault Tolerance**: Graceful degradation and automatic recovery
- **Platform Abstraction**: Unified interface for diverse input devices and operating systems
- **Container-First**: Docker containers for consistent deployment across platforms

### 1.3 Cross-Platform Architecture Diagram

```mermaid
graph TB
    subgraph "Development Environment (macOS/Windows/Linux)"
        DEV_HC[USB/Bluetooth Controllers]
        DEV_HD[Development Display]
        DEV_BROWSER[Chrome/Safari/Firefox]
        DEV_DOCKER[Docker Desktop/Engine]
    end
    
    subgraph "Production Environment (Raspberry Pi)"
        PROD_HC[Arcade Controllers]
        PROD_HD[Arcade Display 1920x1080+]
        PROD_HA[Audio System]
        PROD_HN[Network Interface]
        PROD_BROWSER[Chromium Kiosk]
    end
    
    subgraph "Universal Container Environment"
        subgraph "Frontend Layer"
            SK[SvelteKit Portal UI]
            WGA[Web Gamepad API Bridge]
        end
        
        subgraph "API Gateway"
            NG[Nginx Reverse Proxy]
            WS[WebSocket Gateway]
        end
        
        subgraph "Backend Services"
            FA[FastAPI Core Service]
            PIL[Platform-Aware Input Service]
            GL[Game Launcher Service]
            MS[Cross-Platform Monitoring]
        end
        
        subgraph "Data Layer"
            SQ[SQLite Database]
            FS[File System Storage]
            CF[Platform Configuration]
        end
    end
    
    subgraph "Game Processes"
        PG[Python Games<br/>pacman, dino, tower]
        WG[Web Games<br/>sketch-battles]
        EG[External Games<br/>future additions]
    end
    
    DEV_HC --> WGA
    PROD_HC --> PIL
    WGA --> PIL
    SK --> NG
    NG --> FA
    NG --> WS
    FA --> GL
    GL --> PG
    GL --> WG
    GL --> EG
    FA --> SQ
    MS --> FA
    PIL --> FA
```

---

## 2. Component Architecture

### 2.1 Frontend Layer

#### 2.1.1 SvelteKit Portal UI
```
Component: Portal Frontend
Technology: SvelteKit + TypeScript + TailwindCSS
Purpose: User interface for game selection and system interaction
```

**Responsibilities:**
- Game grid display and navigation
- Real-time system status display
- Settings and configuration interface
- Error handling and user feedback

**Key Features:**
- Reactive UI updates via WebSocket connection
- Universal Web Gamepad API integration (excellent cross-platform support)
- Progressive Web App (PWA) capabilities
- Fullscreen kiosk mode optimization for production
- Development-friendly responsive design for all screen sizes
- Platform-specific optimizations (Safari on macOS, Chrome on all platforms)

**Component Structure:**
```
src/
├── routes/
│   ├── +layout.svelte           # Base layout with navigation
│   ├── +page.svelte             # Main game grid
│   ├── game/[id]/+page.svelte   # Game details/launch
│   ├── settings/+page.svelte    # System settings
│   └── admin/+page.svelte       # Administrative interface
├── lib/
│   ├── components/
│   │   ├── GameCard.svelte      # Individual game display
│   │   ├── StatusBar.svelte     # System status indicator
│   │   └── InputHandler.svelte  # Controller input management
│   ├── stores/
│   │   ├── gameStore.ts         # Game state management
│   │   ├── systemStore.ts       # System status store
│   │   └── inputStore.ts        # Input event store
│   └── api/
│       ├── gameApi.ts           # Game management API client
│       ├── systemApi.ts         # System API client
│       └── websocket.ts         # WebSocket connection handler
```

#### 2.1.2 Chromium Browser Kiosk
```
Component: Browser Runtime
Technology: Chromium with kiosk mode extensions
Purpose: Fullscreen web application host with hardware integration
```

**Configuration:**

Development Mode (macOS/Windows/Linux):
```bash
# Chrome/Safari/Firefox in development
open http://localhost:3000
# Or platform-specific browser launch
```

Production Mode (Raspberry Pi):
```bash
chromium-browser \
  --kiosk \
  --disable-infobars \
  --disable-session-crashed-bubble \
  --disable-translate \
  --no-first-run \
  --fast \
  --fast-start \
  --disable-features=TranslateUI \
  --disk-cache-dir=/tmp/cache \
  --aggressive-cache-discard \
  http://localhost
```

#### 2.1.3 Cross-Platform Input Layer
```
Component: Universal Input Management
Technology: Web Gamepad API + Platform-Specific Fallbacks
Purpose: Consistent controller input across all development and production platforms
```

**Architecture:**
```javascript
class UniversalInputManager {
  constructor() {
    this.primaryMethod = 'web-gamepad-api';
    this.fallbackMethods = this.detectPlatformFallbacks();
    this.keyboardFallback = true;
  }
  
  detectPlatformFallbacks() {
    if (this.isMacOS()) return ['webkit-gamepad', 'keyboard'];
    if (this.isWindows()) return ['directinput', 'xinput', 'keyboard'];
    if (this.isLinux()) return ['evdev', 'keyboard'];
    return ['keyboard']; // Universal fallback
  }
}
```

**Cross-Platform Support:**
- **macOS**: Web Gamepad API (primary), native gamepad support via Safari/Chrome
- **Windows**: Web Gamepad API (primary), DirectInput/XInput (fallback)
- **Linux**: Web Gamepad API (primary), evdev (fallback)
- **Raspberry Pi**: Web Gamepad API (primary), pygame/evdev (fallback)
- **Universal**: Keyboard navigation (arrow keys, WASD, Enter, Escape)

### 2.2 API Gateway Layer

#### 2.2.1 Nginx Reverse Proxy
```
Component: Reverse Proxy
Technology: Nginx with custom configuration
Purpose: Request routing, load balancing, and static file serving
```

**Configuration Structure:**
```nginx
upstream portal_api {
    server portal-api:8000;
}

upstream portal_frontend {
    server portal-frontend:3000;
}

server {
    listen 80;
    
    # Frontend routes
    location / {
        proxy_pass http://portal_frontend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    # API routes
    location /api/ {
        proxy_pass http://portal_api;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    # WebSocket upgrade
    location /ws/ {
        proxy_pass http://portal_api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
    
    # Static assets
    location /assets/ {
        root /var/www;
        expires 30d;
        add_header Cache-Control "public, no-transform";
    }
}
```

### 2.3 Backend Services

#### 2.3.1 FastAPI Core Service
```
Component: Core API Service
Technology: FastAPI + Python 3.11+ + asyncio
Purpose: Central orchestration and API endpoint management
```

**Service Architecture:**
```python
# app/main.py - Application entry point
from fastapi import FastAPI, WebSocket
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    await startup_services()
    yield
    # Shutdown
    await shutdown_services()

app = FastAPI(
    title="Frontier Arcade Portal API",
    version="1.0.0",
    lifespan=lifespan
)

# Service modules
from app.routers import games, system, input_management
from app.services import game_service, system_service, input_service
from app.websocket import websocket_manager
```

**Core Service Modules:**
```
app/
├── main.py                    # FastAPI application
├── config.py                  # Configuration management
├── database.py                # Database connection and models
├── routers/
│   ├── games.py              # Game management endpoints
│   ├── system.py             # System status and control
│   ├── input.py              # Input device management
│   └── admin.py              # Administrative functions
├── services/
│   ├── game_service.py       # Game lifecycle management
│   ├── launcher_service.py   # Process launching and monitoring
│   ├── input_service.py      # Hardware input abstraction
│   ├── system_service.py     # System monitoring and health
│   └── event_service.py      # Event publishing and subscription
├── models/
│   ├── game.py               # Game data models
│   ├── system.py             # System status models
│   └── input.py              # Input device models
├── websocket/
│   ├── manager.py            # WebSocket connection management
│   ├── events.py             # Real-time event handling
│   └── handlers.py           # Message type handlers
└── utils/
    ├── process.py            # Process management utilities
    ├── hardware.py           # Hardware detection utilities
    └── monitoring.py         # Performance monitoring
```

#### 2.3.2 Input Bridge Service
```
Component: Input Management Service
Technology: Python + pygame + evdev + WebSocket
Purpose: Bridge hardware controllers to web interface
```

**Input Processing Pipeline:**
```python
class InputBridge:
    """Bridge between hardware controllers and web interface"""
    
    async def initialize(self):
        # Initialize pygame joystick system
        pygame.joystick.init()
        
        # Detect connected controllers
        self.controllers = self.detect_controllers()
        
        # Start input polling loop
        asyncio.create_task(self.input_polling_loop())
    
    async def input_polling_loop(self):
        while True:
            # Poll hardware events
            events = pygame.event.get()
            
            # Process and normalize events
            normalized_events = self.normalize_events(events)
            
            # Send to WebSocket clients
            await self.websocket_manager.broadcast_events(normalized_events)
            
            await asyncio.sleep(1/120)  # 120Hz polling
```

**Input Event Format:**
```python
class InputEvent(BaseModel):
    controller_id: str
    event_type: str  # "button_press", "button_release", "axis_motion"
    button_id: Optional[int] = None
    axis_id: Optional[int] = None
    value: float
    timestamp: datetime
```

#### 2.3.3 Game Launcher Service
```
Component: Game Process Management
Technology: Python + asyncio + subprocess
Purpose: Launch, monitor, and manage game processes
```

**Game Launcher Implementation:**
```python
class GameLauncher:
    """Manages game process lifecycle"""
    
    def __init__(self):
        self.active_games: Dict[str, GameProcess] = {}
        self.game_registry = GameRegistry()
    
    async def launch_game(self, game_id: str, config: GameConfig) -> GameSession:
        game_meta = await self.game_registry.get_game(game_id)
        
        if game_meta.type == "python":
            return await self.launch_python_game(game_meta, config)
        elif game_meta.type == "web":
            return await self.launch_web_game(game_meta, config)
        else:
            raise UnsupportedGameTypeError(game_meta.type)
    
    async def launch_python_game(self, game_meta: GameMetadata, config: GameConfig):
        # Prepare environment
        env = self.prepare_game_environment(game_meta, config)
        
        # Launch process
        process = await asyncio.create_subprocess_exec(
            "python", game_meta.entry_point,
            cwd=game_meta.path,
            env=env,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )
        
        # Create session
        session = GameSession(
            game_id=game_meta.id,
            process=process,
            started_at=datetime.utcnow()
        )
        
        # Monitor process
        asyncio.create_task(self.monitor_game_process(session))
        
        return session
```

#### 2.3.4 Monitoring Service
```
Component: System Monitoring
Technology: Python + psutil + prometheus_client
Purpose: System health monitoring and metrics collection
```

**Monitoring Implementation:**
```python
class SystemMonitor:
    """Collects and reports system metrics"""
    
    def __init__(self):
        # Prometheus metrics
        self.cpu_usage = Gauge('system_cpu_usage_percent')
        self.memory_usage = Gauge('system_memory_usage_percent')
        self.game_count = Gauge('active_games_count')
        self.controller_count = Gauge('connected_controllers_count')
    
    async def start_monitoring(self):
        while True:
            # Collect system metrics
            cpu_percent = psutil.cpu_percent(interval=1)
            memory_percent = psutil.virtual_memory().percent
            
            # Update Prometheus metrics
            self.cpu_usage.set(cpu_percent)
            self.memory_usage.set(memory_percent)
            
            # Collect custom metrics
            active_games = len(self.game_launcher.active_games)
            connected_controllers = len(self.input_service.controllers)
            
            self.game_count.set(active_games)
            self.controller_count.set(connected_controllers)
            
            await asyncio.sleep(5)  # Update every 5 seconds
```

### 2.4 Data Layer

#### 2.4.1 Database Schema
```sql
-- Game registry and metadata
CREATE TABLE games (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type ENUM('python', 'web', 'external') NOT NULL,
    path VARCHAR(512) NOT NULL,
    entry_point VARCHAR(255),
    thumbnail VARCHAR(512),
    description TEXT,
    players VARCHAR(16),
    controls_required JSON,
    enabled BOOLEAN DEFAULT TRUE,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Game sessions and usage tracking
CREATE TABLE game_sessions (
    id VARCHAR(64) PRIMARY KEY,
    game_id VARCHAR(64) NOT NULL,
    started_at TIMESTAMP NOT NULL,
    ended_at TIMESTAMP,
    duration_seconds INTEGER,
    player_count INTEGER DEFAULT 1,
    final_score INTEGER,
    exit_reason VARCHAR(64),
    controller_config JSON,
    FOREIGN KEY (game_id) REFERENCES games(id)
);

-- System events and logging
CREATE TABLE system_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    level ENUM('debug', 'info', 'warn', 'error', 'critical') NOT NULL,
    component VARCHAR(64) NOT NULL,
    event_type VARCHAR(64) NOT NULL,
    message TEXT NOT NULL,
    metadata JSON,
    INDEX idx_timestamp (timestamp),
    INDEX idx_level (level),
    INDEX idx_component (component)
);

-- Controller configuration and calibration
CREATE TABLE controller_configs (
    id VARCHAR(64) PRIMARY KEY,
    controller_type VARCHAR(128) NOT NULL,
    device_path VARCHAR(255),
    button_mapping JSON NOT NULL,
    axis_mapping JSON NOT NULL,
    deadzone_config JSON,
    calibration_data JSON,
    enabled BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 2.4.2 Configuration Management
```yaml
# config/portal.yaml - Main configuration
portal:
  name: "Frontier Arcade"
  version: "1.0.0"
  display:
    fullscreen: true
    resolution: "1920x1080"
    refresh_rate: 60
  
  input:
    polling_rate: 120  # Hz
    deadzone: 0.1
    exit_combination: ["select", "start"]
  
  games:
    scan_paths:
      - "/games"
      - "/arcade-games"
    auto_discover: true
    launch_timeout: 30
    max_concurrent: 1
  
  monitoring:
    enabled: true
    metrics_port: 9090
    health_check_interval: 5
    
  logging:
    level: "info"
    format: "json"
    rotation: "daily"
    retention_days: 30
```

---

## 3. Inter-Service Communication

### 3.1 Event-Driven Architecture

The system uses an event-driven approach for loose coupling between components:

```python
class EventBus:
    """Central event distribution system"""
    
    def __init__(self):
        self.subscribers: Dict[str, List[Callable]] = {}
        self.event_queue = asyncio.Queue()
    
    async def publish(self, event: SystemEvent):
        """Publish event to all subscribers"""
        await self.event_queue.put(event)
        
        # Notify WebSocket clients
        await self.websocket_manager.broadcast_event(event)
    
    def subscribe(self, event_type: str, handler: Callable):
        """Subscribe to specific event types"""
        if event_type not in self.subscribers:
            self.subscribers[event_type] = []
        self.subscribers[event_type].append(handler)
```

### 3.2 WebSocket Real-Time Communication

```python
class WebSocketManager:
    """Manages WebSocket connections for real-time updates"""
    
    def __init__(self):
        self.active_connections: List[WebSocket] = []
    
    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
    
    async def broadcast_event(self, event: dict):
        """Send event to all connected clients"""
        for connection in self.active_connections:
            try:
                await connection.send_json(event)
            except ConnectionClosedError:
                self.active_connections.remove(connection)
```

### 3.3 Message Types and Formats

```python
# Event type definitions
class SystemEventType(str, Enum):
    GAME_LAUNCHED = "game.launched"
    GAME_EXITED = "game.exited"
    CONTROLLER_CONNECTED = "controller.connected"
    CONTROLLER_DISCONNECTED = "controller.disconnected"
    SYSTEM_ALERT = "system.alert"
    INPUT_EVENT = "input.event"

# Event message format
class SystemEvent(BaseModel):
    event_type: SystemEventType
    timestamp: datetime
    source_component: str
    data: Dict[str, Any]
    correlation_id: Optional[str] = None
```

---

## 4. Process Management

### 4.1 Game Process Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Launching : launch_request
    Launching --> Running : process_started
    Launching --> Failed : launch_error
    Running --> Exiting : exit_signal
    Running --> Crashed : process_died
    Exiting --> Idle : cleanup_complete
    Failed --> Idle : error_handled
    Crashed --> Idle : recovery_complete
```

### 4.2 Process Isolation Strategy

Each game runs in an isolated environment:

```python
def prepare_game_environment(game_meta: GameMetadata) -> Dict[str, str]:
    """Prepare isolated environment for game execution"""
    
    base_env = os.environ.copy()
    
    # Restrict network access for Python games
    if game_meta.type == "python":
        base_env["PYTHONPATH"] = f"{game_meta.path}:{base_env.get('PYTHONPATH', '')}"
        base_env["PYGAME_HIDE_SUPPORT_PROMPT"] = "1"
        
        # Disable network libraries
        base_env["NO_PROXY"] = "*"
        base_env["no_proxy"] = "*"
    
    # Set game-specific variables
    base_env["ARCADE_PORTAL_SESSION"] = game_meta.session_id
    base_env["ARCADE_PORTAL_EXIT_URL"] = f"http://localhost/api/game/exit/{game_meta.session_id}"
    
    return base_env
```

### 4.3 Resource Management

```python
class ResourceManager:
    """Manages system resources for game processes"""
    
    def __init__(self):
        self.cpu_limit = 80  # Maximum CPU usage percentage
        self.memory_limit = 2048  # Maximum memory in MB
    
    async def enforce_limits(self, process: asyncio.subprocess.Process):
        """Apply resource limits to game process"""
        
        # Get process info
        proc = psutil.Process(process.pid)
        
        # Monitor resource usage
        while process.returncode is None:
            cpu_percent = proc.cpu_percent()
            memory_mb = proc.memory_info().rss / 1024 / 1024
            
            if cpu_percent > self.cpu_limit:
                logger.warning(f"Process {process.pid} exceeding CPU limit")
                # Could implement CPU throttling
            
            if memory_mb > self.memory_limit:
                logger.error(f"Process {process.pid} exceeding memory limit")
                await self.terminate_process(process)
                break
            
            await asyncio.sleep(1)
```

---

## 5. Error Handling and Recovery

### 5.1 Fault Tolerance Strategy

The system implements multiple layers of fault tolerance:

1. **Process Level**: Isolated game processes prevent system-wide crashes
2. **Service Level**: Service restart policies and health checks
3. **System Level**: Watchdog monitoring and automatic recovery
4. **User Level**: Graceful error presentation and fallback options

### 5.2 Error Classification

```python
class ErrorSeverity(str, Enum):
    LOW = "low"          # Cosmetic issues, continue operation
    MEDIUM = "medium"    # Degraded functionality, attempt recovery
    HIGH = "high"        # Critical failure, require intervention
    CRITICAL = "critical" # System unusable, emergency protocols

class SystemError(BaseModel):
    severity: ErrorSeverity
    component: str
    error_code: str
    message: str
    timestamp: datetime
    context: Dict[str, Any]
    recovery_action: Optional[str] = None
```

### 5.3 Recovery Mechanisms

```python
class RecoveryManager:
    """Handles automatic recovery from system failures"""
    
    async def handle_game_crash(self, game_session: GameSession):
        """Handle crashed game process"""
        
        # Log crash details
        await self.log_crash(game_session)
        
        # Clean up resources
        await self.cleanup_game_session(game_session)
        
        # Update game status
        await self.game_registry.mark_game_crashed(game_session.game_id)
        
        # Return to portal
        await self.event_bus.publish(SystemEvent(
            event_type=SystemEventType.GAME_EXITED,
            source_component="recovery_manager",
            data={
                "game_id": game_session.game_id,
                "session_id": game_session.id,
                "exit_reason": "crashed"
            }
        ))
    
    async def handle_service_failure(self, service_name: str):
        """Handle service failure and restart"""
        
        logger.error(f"Service {service_name} failed, attempting restart")
        
        # Attempt service restart
        restart_success = await self.restart_service(service_name)
        
        if not restart_success:
            # Escalate to system restart
            await self.schedule_system_restart()
```

---

## 6. Security Architecture

### 6.1 Security Boundaries

```mermaid
graph TD
    subgraph "Trusted Zone"
        API[FastAPI Service]
        DB[Database]
        CONFIG[Configuration]
    end
    
    subgraph "Sandboxed Zone"
        GAMES[Game Processes]
    end
    
    subgraph "Public Zone"
        WEB[Web Interface]
        NGINX[Nginx Proxy]
    end
    
    WEB --> NGINX
    NGINX --> API
    API --> DB
    API --> GAMES
    
    API -.->|Limited Access| CONFIG
    GAMES -.->|No Access| DB
    GAMES -.->|No Access| CONFIG
```

### 6.2 Security Controls

```python
class SecurityManager:
    """Handles security enforcement across the system"""
    
    def __init__(self):
        self.allowed_game_paths = ["/games", "/arcade-games"]
        self.blocked_commands = ["rm", "dd", "mkfs", "fdisk"]
    
    def validate_game_path(self, path: str) -> bool:
        """Ensure game path is within allowed directories"""
        abs_path = os.path.abspath(path)
        return any(abs_path.startswith(allowed) for allowed in self.allowed_game_paths)
    
    def sanitize_launch_command(self, command: List[str]) -> List[str]:
        """Remove dangerous commands from launch sequence"""
        return [cmd for cmd in command if cmd not in self.blocked_commands]
```

---

## 7. Performance Optimization

### 7.1 Caching Strategy

```python
class CacheManager:
    """Manages caching for improved performance"""
    
    def __init__(self):
        self.game_metadata_cache = {}
        self.thumbnail_cache = {}
        self.system_status_cache = {}
    
    async def get_game_metadata(self, game_id: str) -> GameMetadata:
        if game_id not in self.game_metadata_cache:
            metadata = await self.database.get_game_metadata(game_id)
            self.game_metadata_cache[game_id] = metadata
        
        return self.game_metadata_cache[game_id]
```

### 7.2 Resource Optimization

- **Memory**: SQLite connection pooling, object pooling for frequent allocations
- **CPU**: Async processing, efficient event loops, process affinity
- **I/O**: Asset preloading, thumbnail generation, log rotation
- **Network**: Connection reuse, compression, local caching

---

## 8. Deployment Architecture

### 8.1 Container Orchestration

```yaml
# docker-compose.production.yml
version: '3.8'
services:
  portal-api:
    image: frontier-arcade/portal-api:latest
    restart: always
    environment:
      - ENV=production
      - LOG_LEVEL=info
    volumes:
      - ./data:/app/data
      - ./games:/app/games:ro
      - /dev/input:/dev/input
    devices:
      - /dev/input
    privileged: true
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
  
  portal-frontend:
    image: frontier-arcade/portal-frontend:latest
    restart: always
    depends_on:
      portal-api:
        condition: service_healthy
  
  nginx:
    image: nginx:alpine
    restart: always
    ports:
      - "80:80"
    volumes:
      - ./nginx.prod.conf:/etc/nginx/nginx.conf:ro
    depends_on:
      - portal-api
      - portal-frontend
```

### 8.2 System Integration

```bash
#!/bin/bash
# deploy.sh - Deployment script

# Stop existing services
sudo systemctl stop arcade-portal

# Update system
cd /opt/arcade-portal
git pull origin main

# Build containers
docker-compose build

# Deploy with zero downtime
docker-compose up -d --remove-orphans

# Verify deployment
./health-check.sh

# Start system service
sudo systemctl start arcade-portal
sudo systemctl enable arcade-portal
```

This architecture provides a robust, scalable foundation for the Frontier Arcade Portal that can handle the demanding requirements of arcade cabinet deployment while maintaining excellent user experience and operational reliability.