# 🌐 Frontier Arcade Portal - API Specification

**Version**: 1.0  
**Date**: October 2025  
**Status**: Complete - Ready for Implementation

---

## 1. API Overview

### 1.1 Base Information
- **Base URL**: `http://localhost:8000/api/v1`
- **Protocol**: HTTP/1.1 with WebSocket upgrade support
- **Authentication**: None (local arcade cabinet deployment)
- **Content-Type**: `application/json`
- **API Style**: RESTful with real-time WebSocket extensions

### 1.2 Response Format
All API responses follow a consistent format:

```json
{
  "success": true,
  "data": {},
  "message": "Operation completed successfully",
  "timestamp": "2025-10-07T12:00:00Z",
  "request_id": "uuid-v4-string"
}
```

Error responses:
```json
{
  "success": false,
  "error": {
    "code": "GAME_NOT_FOUND",
    "message": "Game with ID 'invalid-game' not found",
    "details": {}
  },
  "timestamp": "2025-10-07T12:00:00Z",
  "request_id": "uuid-v4-string"
}
```

---

## 2. Game Management API

### 2.1 Get All Games

**Endpoint**: `GET /api/v1/games`

**Description**: Retrieve list of all available games with metadata

**Query Parameters**:
- `enabled` (boolean, optional): Filter by enabled status
- `type` (string, optional): Filter by game type (`python`, `web`, `external`)
- `players` (string, optional): Filter by player count (`1`, `2`, `1-2`, `1-4`)

**Example Request**:
```bash
curl "http://localhost:8000/api/v1/games?enabled=true&type=python"
```

**Example Response**:
```json
{
  "success": true,
  "data": {
    "games": [
      {
        "id": "pacman-clone",
        "name": "Pac-Man Clone",
        "type": "python",
        "path": "/games/pacman",
        "entry_point": "main.py",
        "thumbnail": "/assets/thumbnails/pacman.jpg",
        "description": "Classic arcade Pac-Man gameplay with authentic mechanics",
        "players": "1",
        "controls_required": ["joystick", "buttons"],
        "enabled": true,
        "metadata": {
          "difficulty": "medium",
          "genre": "arcade",
          "average_session_time": 300,
          "high_score": 125400
        },
        "status": "available",
        "last_played": "2025-10-06T15:30:00Z",
        "play_count": 47,
        "created_at": "2025-10-01T10:00:00Z",
        "updated_at": "2025-10-06T15:30:00Z"
      },
      {
        "id": "sketch-battles",
        "name": "Sketch Battles",
        "type": "web",
        "path": "/games/SketchBattles",
        "entry_point": "http://localhost:3001",
        "thumbnail": "/assets/thumbnails/sketch-battles.jpg",
        "description": "Real-time multiplayer drawing battles",
        "players": "2",
        "controls_required": ["touch", "buttons"],
        "enabled": true,
        "metadata": {
          "requires_network": true,
          "genre": "social",
          "average_session_time": 180
        },
        "status": "available",
        "network_required": true,
        "created_at": "2025-10-01T10:00:00Z",
        "updated_at": "2025-10-06T14:22:00Z"
      }
    ],
    "total": 4,
    "enabled": 4,
    "by_type": {
      "python": 3,
      "web": 1,
      "external": 0
    }
  },
  "message": "Games retrieved successfully",
  "timestamp": "2025-10-07T12:00:00Z"
}
```

### 2.2 Get Single Game

**Endpoint**: `GET /api/v1/games/{game_id}`

**Description**: Retrieve detailed information for a specific game

**Path Parameters**:
- `game_id` (string, required): Unique game identifier

**Example Request**:
```bash
curl "http://localhost:8000/api/v1/games/pacman-clone"
```

**Example Response**:
```json
{
  "success": true,
  "data": {
    "game": {
      "id": "pacman-clone",
      "name": "Pac-Man Clone",
      "type": "python",
      "path": "/games/pacman",
      "entry_point": "main.py",
      "thumbnail": "/assets/thumbnails/pacman.jpg",
      "description": "Classic arcade Pac-Man gameplay with authentic mechanics and smooth 60fps performance",
      "players": "1",
      "controls_required": ["joystick", "buttons"],
      "enabled": true,
      "metadata": {
        "difficulty": "medium",
        "genre": "arcade",
        "average_session_time": 300,
        "high_score": 125400,
        "controls": {
          "up": "Move Up",
          "down": "Move Down", 
          "left": "Move Left",
          "right": "Move Right"
        },
        "requirements": {
          "python_version": ">=3.11",
          "dependencies": ["pygame>=2.5.0"],
          "min_ram_mb": 256,
          "min_storage_mb": 50
        }
      },
      "status": "available",
      "health_check": {
        "last_check": "2025-10-07T11:55:00Z",
        "status": "healthy",
        "response_time_ms": 45
      },
      "statistics": {
        "total_plays": 47,
        "total_play_time_seconds": 14100,
        "average_session_seconds": 300,
        "last_played": "2025-10-06T15:30:00Z",
        "crash_count": 0
      }
    }
  },
  "message": "Game details retrieved successfully",
  "timestamp": "2025-10-07T12:00:00Z"
}
```

### 2.3 Launch Game

**Endpoint**: `POST /api/v1/games/{game_id}/launch`

**Description**: Launch a specific game with optional configuration

**Path Parameters**:
- `game_id` (string, required): Unique game identifier

**Request Body**:
```json
{
  "player_count": 1,
  "config": {
    "difficulty": "normal",
    "sound_enabled": true,
    "fullscreen": true
  },
  "controller_mapping": {
    "player1": "controller_0",
    "player2": "controller_1"
  }
}
```

**Example Request**:
```bash
curl -X POST "http://localhost:8000/api/v1/games/pacman-clone/launch" \
  -H "Content-Type: application/json" \
  -d '{
    "player_count": 1,
    "config": {
      "difficulty": "normal",
      "sound_enabled": true,
      "fullscreen": true
    }
  }'
```

**Example Response**:
```json
{
  "success": true,
  "data": {
    "session": {
      "session_id": "session_2025_10_07_12_00_123",
      "game_id": "pacman-clone",
      "status": "launching",
      "started_at": "2025-10-07T12:00:00Z",
      "player_count": 1,
      "config": {
        "difficulty": "normal",
        "sound_enabled": true,
        "fullscreen": true
      },
      "process_id": 15432,
      "estimated_launch_time_seconds": 3
    }
  },
  "message": "Game launch initiated successfully",
  "timestamp": "2025-10-07T12:00:00Z"
}
```

### 2.4 Get Game Status

**Endpoint**: `GET /api/v1/games/{game_id}/status`

**Description**: Get current status of a game (running, crashed, available)

**Example Response**:
```json
{
  "success": true,
  "data": {
    "status": "running",
    "session_id": "session_2025_10_07_12_00_123",
    "uptime_seconds": 145,
    "process_id": 15432,
    "resource_usage": {
      "cpu_percent": 15.4,
      "memory_mb": 89,
      "gpu_percent": 12.1
    },
    "player_count": 1,
    "last_activity": "2025-10-07T12:02:25Z"
  },
  "timestamp": "2025-10-07T12:02:25Z"
}
```

### 2.5 Stop Game

**Endpoint**: `POST /api/v1/games/{game_id}/stop`

**Description**: Force stop a running game

**Request Body**:
```json
{
  "reason": "user_request",
  "force": false,
  "save_progress": true
}
```

**Example Response**:
```json
{
  "success": true,
  "data": {
    "session_id": "session_2025_10_07_12_00_123",
    "stopped_at": "2025-10-07T12:05:30Z",
    "final_status": "stopped_by_user",
    "session_duration_seconds": 330,
    "progress_saved": true
  },
  "message": "Game stopped successfully",
  "timestamp": "2025-10-07T12:05:30Z"
}
```

---

## 3. System Management API

### 3.1 System Health Check

**Endpoint**: `GET /api/v1/system/health`

**Description**: Comprehensive system health status

**Example Response**:
```json
{
  "success": true,
  "data": {
    "overall_status": "healthy",
    "components": {
      "portal_api": {
        "status": "healthy",
        "uptime_seconds": 86400,
        "response_time_ms": 12
      },
      "database": {
        "status": "healthy",
        "connection_pool": "8/10",
        "query_time_ms": 3
      },
      "game_launcher": {
        "status": "healthy",
        "active_games": 0,
        "max_concurrent": 1
      },
      "input_service": {
        "status": "healthy",
        "connected_controllers": 2,
        "input_lag_ms": 8
      }
    },
    "system_resources": {
      "cpu_usage_percent": 25.6,
      "memory_usage_percent": 34.2,
      "disk_usage_percent": 45.8,
      "temperature_celsius": 42.5,
      "uptime_seconds": 86400
    },
    "network": {
      "status": "connected",
      "interface": "eth0",
      "ip_address": "192.168.1.100",
      "internet_access": true,
      "latency_ms": 15
    }
  },
  "timestamp": "2025-10-07T12:00:00Z"
}
```

### 3.2 System Logs

**Endpoint**: `GET /api/v1/system/logs`

**Description**: Retrieve recent system logs

**Query Parameters**:
- `level` (string, optional): Filter by log level (`debug`, `info`, `warn`, `error`, `critical`)
- `component` (string, optional): Filter by component name
- `limit` (integer, optional): Maximum number of log entries (default: 100)
- `since` (string, optional): ISO 8601 timestamp to filter logs after

**Example Request**:
```bash
curl "http://localhost:8000/api/v1/system/logs?level=error&limit=10"
```

**Example Response**:
```json
{
  "success": true,
  "data": {
    "logs": [
      {
        "id": 12345,
        "timestamp": "2025-10-07T11:45:00Z",
        "level": "error",
        "component": "game_launcher",
        "event_type": "game_crash",
        "message": "Game process crashed unexpectedly",
        "metadata": {
          "game_id": "dino-blaster",
          "process_id": 14521,
          "exit_code": -11,
          "session_duration": 45
        }
      }
    ],
    "total": 1,
    "filtered": 1,
    "pagination": {
      "limit": 10,
      "offset": 0,
      "has_more": false
    }
  },
  "timestamp": "2025-10-07T12:00:00Z"
}
```

### 3.3 System Configuration

**Endpoint**: `GET /api/v1/system/config`

**Description**: Get current system configuration

**Example Response**:
```json
{
  "success": true,
  "data": {
    "portal": {
      "name": "Frontier Arcade",
      "version": "1.0.0",
      "display": {
        "fullscreen": true,
        "resolution": "1920x1080",
        "refresh_rate": 60
      }
    },
    "input": {
      "polling_rate": 120,
      "deadzone": 0.1,
      "exit_combination": ["select", "start"]
    },
    "games": {
      "scan_paths": ["/games", "/arcade-games"],
      "auto_discover": true,
      "launch_timeout": 30,
      "max_concurrent": 1
    }
  },
  "timestamp": "2025-10-07T12:00:00Z"
}
```

### 3.4 System Restart

**Endpoint**: `POST /api/v1/system/restart`

**Description**: Restart the portal system

**Request Body**:
```json
{
  "reason": "manual_restart",
  "delay_seconds": 5,
  "force": false
}
```

**Example Response**:
```json
{
  "success": true,
  "data": {
    "restart_scheduled": true,
    "delay_seconds": 5,
    "estimated_downtime_seconds": 30,
    "restart_id": "restart_2025_10_07_12_00_456"
  },
  "message": "System restart scheduled",
  "timestamp": "2025-10-07T12:00:00Z"
}
```

---

## 4. Input Management API

### 4.1 List Controllers

**Endpoint**: `GET /api/v1/input/controllers`

**Description**: Get all connected input controllers

**Example Response**:
```json
{
  "success": true,
  "data": {
    "controllers": [
      {
        "id": "controller_0",
        "name": "USB Arcade Controller",
        "type": "usb_hid",
        "device_path": "/dev/input/js0",
        "connected": true,
        "player": 1,
        "button_count": 8,
        "axis_count": 2,
        "capabilities": {
          "buttons": ["A", "B", "X", "Y", "L1", "R1", "SELECT", "START"],
          "axes": ["X", "Y"],
          "dpads": 1
        },
        "calibration": {
          "deadzone": 0.1,
          "sensitivity": 1.0,
          "calibrated_at": "2025-10-01T10:00:00Z"
        },
        "last_activity": "2025-10-07T11:58:30Z"
      },
      {
        "id": "controller_1", 
        "name": "Wireless Gamepad",
        "type": "bluetooth",
        "device_path": "/dev/input/js1",
        "connected": true,
        "player": 2,
        "battery_level": 85,
        "button_count": 12,
        "axis_count": 4,
        "last_activity": "2025-10-07T10:30:00Z"
      }
    ],
    "total": 2,
    "active": 2
  },
  "timestamp": "2025-10-07T12:00:00Z"
}
```

### 4.2 Controller Configuration

**Endpoint**: `GET /api/v1/input/controllers/{controller_id}/config`

**Description**: Get controller-specific configuration

**Example Response**:
```json
{
  "success": true,
  "data": {
    "controller_id": "controller_0",
    "button_mapping": {
      "0": "action_primary",
      "1": "action_secondary", 
      "2": "menu",
      "3": "exit",
      "6": "select",
      "7": "start"
    },
    "axis_mapping": {
      "0": "move_horizontal",
      "1": "move_vertical"
    },
    "deadzone_config": {
      "axis_0": 0.1,
      "axis_1": 0.1
    },
    "calibration_data": {
      "axis_0_min": -32768,
      "axis_0_max": 32767,
      "axis_1_min": -32768,
      "axis_1_max": 32767
    }
  },
  "timestamp": "2025-10-07T12:00:00Z"
}
```

### 4.3 Update Controller Mapping

**Endpoint**: `PUT /api/v1/input/controllers/{controller_id}/mapping`

**Description**: Update button/axis mapping for a controller

**Request Body**:
```json
{
  "button_mapping": {
    "0": "action_primary",
    "1": "action_secondary",
    "2": "menu", 
    "3": "exit"
  },
  "axis_mapping": {
    "0": "move_horizontal",
    "1": "move_vertical"
  }
}
```

**Example Response**:
```json
{
  "success": true,
  "data": {
    "controller_id": "controller_0",
    "mapping_updated": true,
    "validation": {
      "required_buttons_mapped": true,
      "duplicate_mappings": false,
      "warnings": []
    }
  },
  "message": "Controller mapping updated successfully",
  "timestamp": "2025-10-07T12:00:00Z"
}
```

### 4.4 Calibrate Controller

**Endpoint**: `POST /api/v1/input/controllers/{controller_id}/calibrate`

**Description**: Start controller calibration process

**Request Body**:
```json
{
  "calibration_type": "full",
  "timeout_seconds": 60
}
```

**Example Response**:
```json
{
  "success": true,
  "data": {
    "calibration_id": "cal_2025_10_07_12_00_789",
    "controller_id": "controller_0",
    "status": "in_progress",
    "current_step": 1,
    "total_steps": 5,
    "instructions": [
      "Move joystick to center position and hold for 3 seconds",
      "Move joystick to each corner (up-left, up-right, down-left, down-right)",
      "Press each button once: A, B, X, Y, L1, R1, SELECT, START"
    ],
    "timeout_at": "2025-10-07T12:01:00Z"
  },
  "message": "Calibration started",
  "timestamp": "2025-10-07T12:00:00Z"
}
```

---

## 5. WebSocket API

### 5.1 Connection

**Endpoint**: `ws://localhost:8000/ws`

**Description**: WebSocket connection for real-time events

**Connection Example**:
```javascript
const ws = new WebSocket('ws://localhost:8000/ws');

ws.onopen = function(event) {
    console.log('Connected to arcade portal WebSocket');
};

ws.onmessage = function(event) {
    const data = JSON.parse(event.data);
    handleRealtimeEvent(data);
};
```

### 5.2 Event Types

#### 5.2.1 Input Events
```json
{
  "event_type": "input.event",
  "timestamp": "2025-10-07T12:00:00.123Z",
  "source_component": "input_service",
  "data": {
    "controller_id": "controller_0",
    "event_type": "button_press",
    "button_id": 0,
    "value": 1.0,
    "player": 1
  }
}
```

#### 5.2.2 Game Lifecycle Events
```json
{
  "event_type": "game.launched",
  "timestamp": "2025-10-07T12:00:00Z",
  "source_component": "game_launcher",
  "data": {
    "game_id": "pacman-clone",
    "session_id": "session_2025_10_07_12_00_123",
    "process_id": 15432,
    "player_count": 1
  }
}

{
  "event_type": "game.exited",
  "timestamp": "2025-10-07T12:05:30Z",
  "source_component": "game_launcher", 
  "data": {
    "game_id": "pacman-clone",
    "session_id": "session_2025_10_07_12_00_123",
    "duration_seconds": 330,
    "exit_reason": "user_request",
    "final_score": 15420
  }
}
```

#### 5.2.3 System Events
```json
{
  "event_type": "controller.connected",
  "timestamp": "2025-10-07T12:00:00Z",
  "source_component": "input_service",
  "data": {
    "controller_id": "controller_2",
    "controller_name": "New USB Controller",
    "type": "usb_hid",
    "auto_configured": true
  }
}

{
  "event_type": "system.alert",
  "timestamp": "2025-10-07T12:00:00Z",
  "source_component": "system_monitor",
  "data": {
    "level": "warning",
    "message": "High CPU usage detected",
    "details": {
      "cpu_percent": 85.4,
      "threshold": 80.0,
      "duration_seconds": 30
    }
  }
}
```

### 5.3 Client Commands

Clients can send commands via WebSocket:

```json
{
  "command": "subscribe",
  "event_types": ["input.event", "game.launched", "game.exited"]
}

{
  "command": "unsubscribe",
  "event_types": ["input.event"]
}

{
  "command": "ping"
}
```

---

## 6. Error Codes and Handling

### 6.1 Standard HTTP Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `422` - Unprocessable Entity
- `500` - Internal Server Error
- `503` - Service Unavailable

### 6.2 Custom Error Codes

#### Game Management Errors
- `GAME_NOT_FOUND` - Specified game ID does not exist
- `GAME_DISABLED` - Game is disabled and cannot be launched
- `GAME_ALREADY_RUNNING` - Game is already running (single instance limit)
- `GAME_LAUNCH_FAILED` - Game process failed to start
- `GAME_LAUNCH_TIMEOUT` - Game took too long to start
- `INVALID_GAME_CONFIG` - Game configuration is invalid
- `INSUFFICIENT_RESOURCES` - Not enough system resources to launch game

#### Input Management Errors
- `CONTROLLER_NOT_FOUND` - Specified controller ID not found
- `CONTROLLER_DISCONNECTED` - Controller is not connected
- `INVALID_BUTTON_MAPPING` - Button mapping configuration is invalid
- `CALIBRATION_FAILED` - Controller calibration process failed
- `CALIBRATION_TIMEOUT` - Calibration process timed out

#### System Errors
- `SYSTEM_UNHEALTHY` - System is in an unhealthy state
- `SERVICE_UNAVAILABLE` - Required service is not available
- `CONFIGURATION_ERROR` - System configuration is invalid
- `INSUFFICIENT_PERMISSIONS` - Operation requires elevated permissions

### 6.3 Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "GAME_LAUNCH_FAILED",
    "message": "Failed to launch game 'pacman-clone'",
    "details": {
      "game_id": "pacman-clone",
      "reason": "missing_dependencies",
      "missing_packages": ["pygame>=2.5.0"],
      "suggested_action": "Install missing dependencies"
    },
    "correlation_id": "error_2025_10_07_12_00_999"
  },
  "timestamp": "2025-10-07T12:00:00Z",
  "request_id": "req_2025_10_07_12_00_123"
}
```

---

## 7. Rate Limiting and Quotas

### 7.1 Rate Limits
- **Game Launch**: 1 per 5 seconds per game
- **System Commands**: 10 per minute
- **Configuration Updates**: 5 per minute
- **Log Requests**: 100 per minute

### 7.2 Resource Quotas
- **Concurrent Games**: 1 (arcade cabinet constraint)
- **WebSocket Connections**: 10 concurrent
- **Log Entry Limit**: 10,000 entries (rolling window)
- **Session History**: 1,000 sessions

---

## 8. API Versioning

### 8.1 Version Strategy
- **Current Version**: v1
- **URL Format**: `/api/v1/`
- **Backward Compatibility**: Maintained for 1 major version
- **Deprecation Notice**: 6 months advance notice

### 8.2 Version Headers
```http
API-Version: 1.0
Supported-Versions: 1.0, 1.1
Deprecated-Versions: 
```

---

## 9. Development and Testing

### 9.1 API Testing
```bash
# Health check
curl -X GET "http://localhost:8000/api/v1/system/health"

# List games  
curl -X GET "http://localhost:8000/api/v1/games"

# Launch game
curl -X POST "http://localhost:8000/api/v1/games/pacman-clone/launch" \
  -H "Content-Type: application/json" \
  -d '{"player_count": 1}'

# WebSocket connection test
websocat ws://localhost:8000/ws
```

### 9.2 Mock Data
The API includes mock data endpoints for development:

```bash
# Generate mock game data
curl -X POST "http://localhost:8000/api/v1/dev/mock/games"

# Generate mock input events
curl -X POST "http://localhost:8000/api/v1/dev/mock/input"

# Simulate game session
curl -X POST "http://localhost:8000/api/v1/dev/mock/session"
```

This comprehensive API specification provides all the endpoints, data formats, and integration details needed to build the frontend interface and integrate with the existing game collection.