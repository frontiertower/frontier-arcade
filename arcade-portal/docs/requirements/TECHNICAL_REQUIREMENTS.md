# 🎮 Frontier Arcade Portal - Technical Requirements Document

**Version**: 1.1  
**Date**: October 2025  
**Project**: Frontier Arcade Cabinet Portal System  
**Status**: Complete - Ready for Cross-Platform Implementation

---

## 1. Executive Summary

### 1.1 Project Overview
The Frontier Arcade Portal is a full-screen game selection and management system designed for cross-platform development and arcade cabinet deployment. The system provides a unified interface for launching Python pygame-based games, web-based games, and external applications while maintaining professional arcade cabinet user experience. 

**Development Environment**: macOS, Windows, or Linux for development  
**Production Deployment**: Raspberry Pi arcade cabinets with optimized performance

### 1.2 Key Objectives
- **Unified Game Portal**: Single interface for all arcade games
- **Cross-Platform Development**: Native development on macOS, Windows, or Linux
- **Professional UX**: Full-screen, touch and joystick navigation
- **Production Ready**: Monitoring, deployment, and maintenance capabilities
- **Extensible Architecture**: Support for future games and features
- **Universal Input Support**: Web Gamepad API with platform-specific fallbacks

### 1.3 Success Criteria
- Portal response time < 100ms for all user interactions
- Game launch time < 3 seconds for all supported games
- System uptime > 99.5% during operational hours
- Zero unrecoverable system crashes
- Cross-platform development with < 30-second setup time
- Support for 10+ concurrent cabinet deployments

---

## 2. System Requirements

### 2.1 Hardware Requirements

#### Development Environment Hardware

##### macOS Development (Primary)
- **CPU**: Apple Silicon M1, M2, or M3 (Intel Macs supported but not recommended)
- **RAM**: 8GB minimum, 16GB recommended for optimal Docker performance
- **Storage**: 256GB+ SSD with 50GB+ free space for development environment
- **Display**: Any resolution (portal scales to target resolution)
- **Input**: USB controllers, Bluetooth gamepads, or keyboard for testing
- **Network**: WiFi or Ethernet for development services

##### Alternative Development Platforms
- **Windows**: x64 processor, 8GB+ RAM, Docker Desktop support
- **Linux**: x64/ARM64 processor, 8GB+ RAM, native Docker support
- **Performance Note**: macOS on Apple Silicon provides best development performance

#### Production Deployment Hardware

##### Minimum Arcade Cabinet Specifications
- **CPU**: Raspberry Pi 4B (4GB RAM) or equivalent ARM64 processor
- **Storage**: 64GB microSD card (Class 10/U3)
- **Display**: 1920x1080 minimum resolution
- **Input**: USB arcade controller or joystick with minimum 8 buttons
- **Network**: Ethernet or WiFi for web games and remote management
- **Audio**: HDMI audio or USB audio interface

##### Recommended Arcade Cabinet Specifications  
- **CPU**: Raspberry Pi 5 (8GB RAM) for optimal performance
- **Storage**: 128GB high-endurance microSD card + USB 3.0 storage
- **Display**: 4K display support for enhanced visual experience
- **Input**: Professional arcade control panel with JAMMA connector
- **Network**: Gigabit Ethernet for low-latency web gaming
- **Audio**: Dedicated audio amplifier for cabinet speakers

#### Supported Controllers (Cross-Platform)

##### Development Controllers (All Platforms)
- **USB Gamepads**: Xbox, PlayStation, generic USB controllers
- **Bluetooth Controllers**: Modern wireless gamepads (excellent macOS support)
- **Keyboard**: Universal fallback navigation (arrow keys, WASD, Enter, Escape)
- **macOS-Specific**: Native gamepad support via Web Gamepad API

##### Production Arcade Controllers
- Standard USB HID-compliant joysticks and gamepads
- JAMMA-compatible arcade control panels  
- Raspberry Pi GPIO-connected arcade buttons
- Bluetooth gamepad controllers (backup/wireless option)

### 2.2 Software Requirements

#### Development Environment Operating Systems
- **macOS**: macOS 12+ (Monterey) with Apple Silicon preferred
- **Windows**: Windows 10/11 with WSL2 and Docker Desktop
- **Linux**: Ubuntu 20.04+ LTS, Debian 11+, or equivalent
- **Container Runtime**: Docker Desktop (macOS/Windows) or Docker Engine 24.0+ (Linux)

#### Production Deployment Operating Systems
- **Primary**: Raspberry Pi OS (64-bit) based on Debian Bookworm
- **Alternative**: Ubuntu Server 22.04 LTS (ARM64)
- **Container Runtime**: Docker Engine 24.0+ with Docker Compose v2

#### Core Dependencies (Cross-Platform)
- **Python**: 3.11+ with asyncio support (all platforms)
- **Node.js**: 20 LTS for SvelteKit frontend development (all platforms)
- **Database**: SQLite for local storage, PostgreSQL for multi-cabinet deployments
- **Web Server**: Nginx for reverse proxy and static file serving
- **Development Browser**: Chrome/Safari/Firefox for development, Chromium 120+ for production kiosk mode

#### Platform-Specific Tools

##### macOS Development Tools
- **Homebrew**: Package manager for macOS dependencies
- **Python**: Installed via Homebrew (`brew install python@3.11`)
- **Node.js**: Installed via Homebrew (`brew install node@20`)
- **Docker**: Docker Desktop for Mac with Apple Silicon optimization
- **Controllers**: Native Web Gamepad API support in Safari and Chrome

##### Windows Development Tools
- **Package Manager**: Chocolatey or winget for dependency management
- **WSL2**: Windows Subsystem for Linux for Linux-like development
- **Docker**: Docker Desktop for Windows
- **Controllers**: Web Gamepad API support in Chrome and Edge

##### Linux Development Tools
- **Package Manager**: apt, yum, or distribution-specific package manager
- **Docker**: Native Docker Engine installation
- **Controllers**: Web Gamepad API support in Chrome and Firefox

#### Python Dependencies
```python
# Core API Framework
fastapi>=0.104.0
uvicorn[standard]>=0.24.0
pydantic>=2.5.0

# Game Integration
pygame>=2.5.0
subprocess32  # Enhanced subprocess handling
psutil>=5.9.0  # System monitoring

# Input Handling (Cross-Platform)
pygame-controller>=1.0.0
# Platform-specific input libraries
evdev>=1.6.0  # Linux input device access  
# Note: macOS uses Web Gamepad API as primary, pygame as fallback
# Windows uses Web Gamepad API as primary, DirectInput as fallback

# Database & Storage
sqlalchemy>=2.0.0
alembic>=1.13.0  # Database migrations

# Monitoring & Logging
prometheus-client>=0.19.0
structlog>=23.2.0

# Web Integration
aiofiles>=23.2.0
websockets>=12.0
```

#### Frontend Dependencies
```json
{
  "dependencies": {
    "@sveltejs/kit": "^2.0.0",
    "svelte": "^4.2.0",
    "typescript": "^5.3.0",
    "tailwindcss": "^3.3.0",
    "lucide-svelte": "^0.294.0",
    "socket.io-client": "^4.7.0"
  }
}
```

---

## 3. Functional Requirements

### 3.1 Game Portal Interface

#### FR-001: Game Grid Display
- **Priority**: Critical
- **Description**: Display available games in a responsive grid layout
- **Acceptance Criteria**:
  - Grid displays game thumbnails, titles, and player counts
  - Support for 4-6 games per row on 1920x1080 display
  - Visual indicators for game availability and player requirements
  - Smooth scrolling for large game collections

#### FR-002: Game Selection Navigation
- **Priority**: Critical
- **Description**: Navigate game selection using arcade controls
- **Acceptance Criteria**:
  - Joystick/D-pad navigation between games
  - Primary button selects highlighted game
  - Secondary button returns to main menu or exits portal
  - Visual highlight clearly indicates selected game
  - Wrap-around navigation at grid boundaries

#### FR-003: Game Launch System
- **Priority**: Critical
- **Description**: Launch selected games with proper environment setup
- **Acceptance Criteria**:
  - Python games launch as isolated subprocess
  - Web games open in fullscreen embedded browser
  - Game launch completes within 3 seconds
  - Portal gracefully handles game failures
  - Return to portal after game completion

### 3.2 Game Integration

#### FR-004: Python Game Integration
- **Priority**: Critical
- **Description**: Support for existing pygame-based arcade games
- **Acceptance Criteria**:
  - Launch games from `/pacman`, `/DinoBlasterRunner`, `/Tower-Madness` directories
  - Preserve game-specific control mappings
  - Handle game crashes and return to portal
  - Support for game-specific configuration overrides

#### FR-005: Web Game Integration
- **Priority**: High
- **Description**: Support for web-based games with URL integration
- **Acceptance Criteria**:
  - Embed web games in fullscreen iframe
  - Handle exit URLs to return to portal
  - Support for SketchBattles multiplayer features
  - Network connectivity requirements validation

#### FR-006: Exit and Return Mechanism
- **Priority**: Critical
- **Description**: Universal method for returning to portal from any game
- **Acceptance Criteria**:
  - Reserved button combination (e.g., Select + Start) exits any game
  - Games register exit handlers for clean shutdown
  - Portal detects game termination and restores interface
  - Save game progress where applicable

### 3.3 Input System

#### FR-007: Universal Controller Input Management
- **Priority**: Critical
- **Description**: Handle controller input across all platforms and portal/games
- **Acceptance Criteria**:
  - Auto-detect connected controllers on all platforms (macOS, Windows, Linux, Raspberry Pi)
  - Web Gamepad API as primary input method (excellent cross-platform support)
  - Platform-specific fallback libraries (pygame, evdev, DirectInput)
  - Support for player 1 and player 2 controllers
  - Configurable button mapping per game and platform

#### FR-008: Web Gamepad API Integration (Enhanced)
- **Priority**: Critical (upgraded from High)
- **Description**: Primary input method using Web Gamepad API for cross-platform compatibility
- **Acceptance Criteria**:
  - Gamepad API events control portal navigation on all platforms
  - Real-time input response < 16ms (60fps)
  - Support for analog stick input where applicable
  - Universal keyboard fallback navigation (arrow keys, WASD, Enter, Escape)
  - Platform-specific controller optimizations (macOS Bluetooth, Windows DirectInput, Linux HID)
  - Graceful degradation when gamepad API unavailable

### 3.4 System Management

#### FR-009: Game Registry Management
- **Priority**: High
- **Description**: Dynamic discovery and management of available games
- **Acceptance Criteria**:
  - Automatic scanning for game directories
  - Metadata extraction (title, description, thumbnails)
  - Game availability status tracking
  - Support for disabled/maintenance games

#### FR-010: Cross-Platform Health Monitoring
- **Priority**: High
- **Description**: Monitor system and game health across development and production environments
- **Acceptance Criteria**:
  - Real-time system resource monitoring (CPU, RAM, storage) on all platforms
  - Game process monitoring and restart capabilities
  - Network connectivity status for web games
  - Hardware input device status monitoring (Web Gamepad API and platform-specific)
  - Platform-specific optimizations (macOS Activity Monitor integration, Windows Performance Counters, Linux /proc monitoring)
  - Development vs production environment detection and appropriate monitoring

---

## 4. Non-Functional Requirements

### 4.1 Performance Requirements

#### NFR-001: Cross-Platform Response Time
- Portal interface responds to input within 100ms on all platforms
- Game selection highlights update within 16ms (60fps) on all platforms
- API calls complete within 500ms for local operations
- Web game loading completes within 5 seconds
- macOS development environment: < 50ms response time (leveraging Apple Silicon performance)
- Web Gamepad API input latency < 10ms on modern browsers

#### NFR-002: Platform-Specific Resource Utilization

##### Development Environment (macOS/Windows/Linux)
- Portal system uses < 1GB RAM when idle (development overhead)
- CPU usage < 30% during normal operation (including Docker overhead)
- Storage usage < 5GB for complete development environment
- Network bandwidth < 2Mbps for development operations

##### Production Environment (Raspberry Pi)
- Portal system uses < 512MB RAM when idle
- CPU usage < 25% during normal portal operation  
- Storage usage < 2GB for portal system (excluding games)
- Network bandwidth < 1Mbps for portal operations

#### NFR-003: Concurrent Operations
- Support for background system monitoring during gameplay
- Handle multiple simultaneous web requests (admin interface)
- Queue game launch requests to prevent resource conflicts
- Maintain responsive portal during game installations

### 4.2 Reliability Requirements

#### NFR-004: System Availability
- 99.5% uptime during operational hours
- Automatic recovery from crashes within 30 seconds
- Graceful handling of hardware disconnections
- Data persistence across system reboots

#### NFR-005: Error Handling
- No user-visible crashes or error dialogs
- Automatic fallback for missing game assets
- Graceful degradation when network unavailable
- Comprehensive error logging for debugging

### 4.3 Usability Requirements

#### NFR-006: User Interface
- Fully operable without keyboard or mouse
- Consistent visual design across all screens
- High contrast mode for accessibility
- Intuitive navigation requiring no instructions

#### NFR-007: Arcade Cabinet Integration
- Fullscreen operation with no desktop visibility
- Support for various display aspect ratios
- Automatic screen orientation detection
- Cabinet-specific branding and customization

### 4.4 Security Requirements

#### NFR-008: System Security
- No external network access for Python games
- Sandboxed execution environment for untrusted content
- Secure configuration management for sensitive settings
- Regular security update mechanisms

#### NFR-009: Data Protection
- No collection of personally identifiable information
- Local storage of game statistics and preferences
- Secure communication for remote management features
- Protection against malicious game content

---

## 5. Integration Requirements

### 5.1 Existing Game Integration

#### INT-001: Pac-Man Clone Integration
- **Game Path**: `/pacman/main.py`
- **Dependencies**: pygame>=2.5.0
- **Launch Command**: `python main.py`
- **Control Mapping**: Arrow keys → D-pad
- **Exit Method**: ESC key or portal exit combination

#### INT-002: Sketch Battles Integration
- **Game Type**: Web application (Next.js)
- **URL**: `http://localhost:3000` (when running locally)
- **Dependencies**: Node.js, npm
- **Special Requirements**: Internet connectivity for Supabase backend
- **Exit Method**: URL callback to portal

#### INT-003: Dino Blaster Runner Integration
- **Game Path**: `/DinoBlasterRunner/main.py`
- **Dependencies**: pygame>=2.5.0
- **Launch Command**: `python main.py`
- **Control Mapping**: Space → Jump, Enter → Shoot
- **Exit Method**: ESC key or portal exit combination

#### INT-004: Tower Madness Integration
- **Game Path**: `/Tower-Madness/main.py`
- **Dependencies**: pygame>=2.5.0, openai>=1.3.0, python-dotenv>=1.0.0
- **Launch Command**: `python main.py`
- **Control Mapping**: W/S → Elevator, E → Doors
- **Special Requirements**: Optional OpenAI API key for enhanced features

### 5.2 Web Game Integration Standards

#### INT-005: URL Exit Callback Protocol
```javascript
// Standard exit URL format
const exitURL = `${portalBaseURL}/api/game/exit?session=${sessionId}&score=${finalScore}`;

// Exit button implementation
function exitToPortal() {
    window.location.href = exitURL;
}
```

#### INT-006: Game Metadata Format
```json
{
  "name": "Game Title",
  "type": "python|web|external",
  "path": "/path/to/game",
  "thumbnail": "/assets/thumbnails/game.jpg",
  "players": "1|2|1-2|1-4",
  "controls": ["joystick", "buttons", "touch"],
  "requirements": {
    "network": false,
    "python_version": ">=3.11",
    "dependencies": ["pygame>=2.5.0"]
  }
}
```

---

## 6. API Requirements

### 6.1 Game Management API

#### API-001: Game Registry Endpoints
```yaml
GET /api/games:
  description: List all available games
  response: Array of game metadata objects
  
POST /api/games/{game_id}/launch:
  description: Launch a specific game
  request: { player_count?: number, config?: object }
  response: { session_id: string, status: "launching|running|failed" }

GET /api/games/{game_id}/status:
  description: Get current game status
  response: { status: "idle|running|crashed", uptime?: number }

POST /api/games/{game_id}/stop:
  description: Force stop a running game
  response: { success: boolean, message: string }
```

#### API-002: System Status Endpoints
```yaml
GET /api/system/health:
  description: System health check
  response: {
    status: "healthy|degraded|unhealthy",
    cpu_usage: number,
    memory_usage: number,
    disk_usage: number,
    controllers: Array<controller_status>
  }

GET /api/system/logs:
  description: Recent system logs
  query_params: { level?: "debug|info|warn|error", limit?: number }
  response: Array of log entries

POST /api/system/restart:
  description: Restart portal system
  response: { success: boolean, estimated_downtime: number }
```

### 6.2 Input Management API

#### API-003: Controller Configuration
```yaml
GET /api/input/controllers:
  description: List connected controllers
  response: Array of controller objects

POST /api/input/calibrate:
  description: Start controller calibration
  request: { controller_id: string }
  response: { calibration_id: string, instructions: Array<string> }

PUT /api/input/mapping:
  description: Update button mapping
  request: { controller_id: string, mapping: object }
  response: { success: boolean }
```

### 6.3 WebSocket Events

#### API-004: Real-time Event Stream
```yaml
Events:
  controller.connected: { controller_id: string, type: string }
  controller.disconnected: { controller_id: string }
  game.launched: { game_id: string, session_id: string }
  game.exited: { game_id: string, session_id: string, duration: number }
  system.alert: { level: "info|warn|error", message: string }
```

---

## 7. Data Requirements

### 7.1 Database Schema

#### Game Registry Table
```sql
CREATE TABLE games (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    type ENUM('python', 'web', 'external') NOT NULL,
    path VARCHAR(512) NOT NULL,
    thumbnail VARCHAR(512),
    players VARCHAR(16),
    enabled BOOLEAN DEFAULT TRUE,
    metadata JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

#### Game Sessions Table
```sql
CREATE TABLE game_sessions (
    id VARCHAR(64) PRIMARY KEY,
    game_id VARCHAR(64) NOT NULL,
    started_at TIMESTAMP NOT NULL,
    ended_at TIMESTAMP,
    duration_seconds INTEGER,
    player_count INTEGER,
    final_score INTEGER,
    exit_reason VARCHAR(64),
    FOREIGN KEY (game_id) REFERENCES games(id)
);
```

#### System Events Table
```sql
CREATE TABLE system_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    level ENUM('debug', 'info', 'warn', 'error') NOT NULL,
    component VARCHAR(64) NOT NULL,
    message TEXT NOT NULL,
    metadata JSON
);
```

### 7.2 Configuration Management

#### Portal Configuration
```yaml
# config/portal.yaml
portal:
  name: "Frontier Arcade"
  fullscreen: true
  auto_start: true
  exit_combination: ["select", "start"]
  
display:
  resolution: "1920x1080"
  orientation: "landscape"
  refresh_rate: 60
  
games:
  scan_directories: ["/games", "/arcade-games"]
  auto_discover: true
  launch_timeout: 30
  
input:
  primary_controller: 0
  secondary_controller: 1
  deadzone: 0.1
  
monitoring:
  enabled: true
  metrics_port: 9090
  log_level: "info"
```

---

## 8. Deployment Requirements

### 8.1 Container Configuration

#### Docker Compose Structure
```yaml
version: '3.8'
services:
  portal-api:
    build: ./api
    ports:
      - "8000:8000"
    volumes:
      - ./games:/games:ro
      - ./data:/data
      - /dev/input:/dev/input
    devices:
      - /dev/input
    privileged: true
    
  portal-frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    depends_on:
      - portal-api
      
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
```

### 8.2 System Integration

#### Systemd Service Configuration
```ini
[Unit]
Description=Frontier Arcade Portal
After=docker.service
Requires=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
ExecStart=/usr/bin/docker-compose -f /opt/arcade-portal/docker-compose.yml up -d
ExecStop=/usr/bin/docker-compose -f /opt/arcade-portal/docker-compose.yml down
TimeoutStartSec=0

[Install]
WantedBy=multi-user.target
```

#### Kiosk Mode Setup
```bash
# /home/pi/.config/autostart/arcade-portal.desktop
[Desktop Entry]
Type=Application
Name=Arcade Portal
Exec=chromium-browser --kiosk --disable-infobars --disable-session-crashed-bubble http://localhost
Hidden=false
NoDisplay=false
X-GNOME-Autostart-enabled=true
```

---

## 9. Testing Requirements

### 9.1 Unit Testing
- FastAPI endpoint testing with pytest
- Input handling validation tests
- Game launcher subprocess tests
- Database operation tests

### 9.2 Integration Testing
- End-to-end game launch workflows
- Controller input integration tests
- Web game embedding tests
- System monitoring validation

### 9.3 Hardware-in-Loop Testing
- Physical controller compatibility tests
- Display resolution and refresh rate tests
- Audio output validation
- Performance testing under load

### 9.4 User Acceptance Testing
- Arcade cabinet usability testing
- Non-technical user navigation tests
- Stress testing with multiple games
- Recovery testing after system failures

---

## 10. Maintenance and Operations

### 10.1 Monitoring and Alerting
- Prometheus metrics collection
- Grafana dashboard for system visualization
- Automated alerts for system failures
- Game crash detection and reporting

### 10.2 Backup and Recovery
- Automated configuration backups
- Game save state preservation
- System image creation for disaster recovery
- Remote backup verification

### 10.3 Update Management
- Over-the-air portal updates
- Game addition and removal procedures
- Rolling updates for multi-cabinet deployments
- Rollback procedures for failed updates

---

## Appendices

### Appendix A: Existing Codebase Analysis
- Detailed analysis of current game implementations
- Identified reusable components and patterns
- Migration requirements for existing games

### Appendix B: Hardware Compatibility Matrix
- Tested arcade controller models
- Display compatibility and performance notes
- Raspberry Pi model performance comparisons

### Appendix C: Security Considerations
- Threat model for arcade cabinet deployment
- Security hardening recommendations
- Network isolation requirements

### Appendix D: Performance Benchmarks
- Expected system resource utilization
- Game launch time measurements
- Network latency requirements for web games