# 🚀 Frontier Arcade Portal - Cross-Platform Deployment Guide

**Version**: 1.1  
**Date**: October 2025  
**Status**: Complete - Ready for Cross-Platform Development and Production

---

## 1. Deployment Overview

### 1.1 Cross-Platform Deployment Architecture

The Frontier Arcade Portal uses a containerized microservices architecture designed for cross-platform development and easy deployment on Raspberry Pi arcade cabinets. The system supports a "develop anywhere, deploy everywhere" philosophy.

**Development Targets**: macOS, Windows, Linux (optimal development experience)  
**Production Target**: Raspberry Pi arcade cabinets (optimized for performance and reliability)

```mermaid
graph TB
    subgraph "Physical Cabinet"
        RPI[Raspberry Pi 5]
        CTRL[Arcade Controllers]
        DISP[Display Screen]
        AUD[Audio System]
    end
    
    subgraph "Container Platform"
        DOCKER[Docker Engine]
        COMPOSE[Docker Compose]
    end
    
    subgraph "Application Services"
        NGINX[Nginx Proxy]
        API[Portal API]
        FRONTEND[SvelteKit Frontend]
        INPUT[Input Bridge]
    end
    
    subgraph "Data & Storage"
        DB[(SQLite Database)]
        ASSETS[Game Assets]
        LOGS[Log Files]
    end
    
    RPI --> DOCKER
    DOCKER --> COMPOSE
    COMPOSE --> NGINX
    COMPOSE --> API
    COMPOSE --> FRONTEND
    COMPOSE --> INPUT
    API --> DB
    FRONTEND --> ASSETS
    API --> LOGS
```

### 1.2 Deployment Targets

#### Development Environments

##### macOS Development (Recommended)
- **Hardware**: Apple Silicon M1/M2/M3 Macs (8GB+ RAM)
- **OS**: macOS 12+ (Monterey or later)
- **Deployment**: Docker Desktop for Mac or native development
- **Networking**: Local development with hot reload
- **Performance**: Excellent (native Apple Silicon performance)

##### Windows Development
- **Hardware**: x64 processor, 8GB+ RAM
- **OS**: Windows 10/11 with WSL2
- **Deployment**: Docker Desktop for Windows
- **Networking**: Local development with WSL2 networking
- **Performance**: Good (Docker Desktop optimization)

##### Linux Development
- **Hardware**: x64/ARM64 processor, 8GB+ RAM
- **OS**: Ubuntu 20.04+ LTS, Debian 11+
- **Deployment**: Native Docker Engine
- **Networking**: Native Linux networking
- **Performance**: Excellent (native Docker performance)

#### Production Targets

##### Primary Target: Raspberry Pi Arcade Cabinet
- **Hardware**: Raspberry Pi 5 (8GB RAM recommended)
- **OS**: Raspberry Pi OS 64-bit (Debian Bookworm)
- **Deployment**: Docker Compose with systemd integration
- **Networking**: Local network with optional internet access
- **Optimization**: ARM64 native containers, GPU acceleration

##### Secondary Target: Cloud/Server Deployment
- **Hardware**: Any Linux server (2+ cores, 4GB+ RAM)
- **OS**: Ubuntu 22.04 LTS or similar
- **Deployment**: Docker Swarm or Kubernetes
- **Networking**: Public internet with SSL termination
- **Scaling**: Horizontal scaling for multiple cabinets

---

## 2. Cross-Platform Development Deployment

### 2.1 macOS Development Setup

#### Quick Start (30 seconds)
```bash
# Clone and setup
git clone --recursive https://github.com/frontiertower/frontier-arcade.git
cd frontier-arcade/arcade-portal
make setup-dev  # Auto-detects macOS and installs dependencies
make dev        # Start development servers
```

#### Manual macOS Setup
```bash
# Install Homebrew if not present
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install development dependencies
brew install python@3.11 node@20 git
brew install --cask docker

# Configure Docker for Apple Silicon
echo "export DOCKER_DEFAULT_PLATFORM=linux/arm64" >> ~/.zshrc
source ~/.zshrc

# Start Docker Desktop
open -a Docker

# Clone project
git clone --recursive https://github.com/frontiertower/frontier-arcade.git
cd frontier-arcade/arcade-portal

# Setup Python environment
cd api
poetry install
cd ..

# Setup Node.js environment  
cd frontend
npm install
cd ..

# Start development (native - fastest)
make dev
```

#### macOS Docker Optimization
```yaml
# deployment/docker-compose.dev.yml (macOS optimized)
version: '3.8'
services:
  portal-api:
    platform: linux/arm64  # Native Apple Silicon
    build:
      context: ../api
      dockerfile: Dockerfile.arm64
    volumes:
      - ../api:/app/code:cached  # macOS volume optimization
      - node_modules:/app/code/node_modules  # Prevent sync issues
    
  portal-frontend:
    platform: linux/arm64
    build:
      context: ../frontend
      dockerfile: Dockerfile.arm64
    volumes:
      - ../frontend:/app/code:cached
      - node_modules:/app/code/node_modules
```

### 2.2 Windows Development Setup

#### Prerequisites
```powershell
# Install via winget (recommended)
winget install Python.Python.3.11
winget install OpenJS.NodeJS.LTS  
winget install Git.Git
winget install Docker.DockerDesktop

# Or via Chocolatey
choco install python311 nodejs git docker-desktop

# Enable WSL2 for optimal Docker performance
wsl --install
```

#### Setup Process
```bash
# In PowerShell or WSL2
git clone --recursive https://github.com/frontiertower/frontier-arcade.git
cd frontier-arcade/arcade-portal

# Auto-setup
make setup-dev

# Manual setup
cd api
pip install poetry
poetry install
cd ../frontend
npm install
cd ..

# Start development
make dev
```

### 2.3 Linux Development Setup

#### Ubuntu/Debian Setup
```bash
# Install dependencies
sudo apt update
sudo apt install -y python3.11 python3.11-dev python3-pip nodejs npm git docker.io docker-compose

# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Clone and setup
git clone --recursive https://github.com/frontiertower/frontier-arcade.git
cd frontier-arcade/arcade-portal
make setup-dev
make dev
```

### 2.4 Cross-Platform Development Workflow

#### Development Modes

##### Native Development (Recommended)
```bash
# Best performance for development
make dev

# This starts:
# - FastAPI with hot reload on :8000
# - SvelteKit dev server on :3000
# - Direct file watching and fast rebuilds
```

##### Docker Development
```bash
# Containerized development (slower but consistent)
make dev-docker

# This starts:
# - All services in Docker containers
# - Consistent across all platforms
# - Slower file watching and rebuilds
```

##### Hybrid Development
```bash
# Run API natively, frontend in Docker (or vice versa)
make dev-api &      # Native API (fast)
make dev-frontend   # Native frontend (fast)

# Or mix and match based on what you're developing
```

#### Controller Testing Across Platforms
```bash
# Test Web Gamepad API support
make test-controllers

# Platform-specific testing
make test-controllers-macos    # Opens Safari and Chrome
make test-controllers-windows  # Tests DirectInput and XInput
make test-controllers-linux    # Tests evdev and HID
```

#### Cross-Platform CI/CD
```yaml
# .github/workflows/cross-platform.yml
name: Cross-Platform Testing
on: [push, pull_request]

jobs:
  test-macos:
    runs-on: macos-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup macOS environment
        run: make setup-dev
      - name: Run tests
        run: make test

  test-windows:
    runs-on: windows-latest  
    steps:
      - uses: actions/checkout@v4
      - name: Setup Windows environment
        run: make setup-dev
      - name: Run tests
        run: make test

  test-linux:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Linux environment
        run: make setup-dev
      - name: Run tests
        run: make test
```

#### Deployment Pipeline
```bash
# Development → Production Workflow

# 1. Develop on your platform (macOS/Windows/Linux)
make dev
make test

# 2. Build cross-platform Docker images
make build-multiarch

# 3. Test locally with production-like setup
make test-prod-local

# 4. Deploy to Raspberry Pi
make deploy-to-pi PI_HOST=192.168.1.100

# 5. Verify deployment
make verify-deployment PI_HOST=192.168.1.100
```

#### Remote Development
```bash
# Connect to Raspberry Pi for remote development
ssh pi@arcade-cabinet.local

# Mount Pi filesystem locally (macOS/Linux)
sshfs pi@arcade-cabinet.local:/opt/arcade-portal ~/mnt/arcade-pi

# Edit files locally, sync to Pi
make sync-to-pi PI_HOST=arcade-cabinet.local

# Hot reload on Pi while developing locally
make dev-remote PI_HOST=arcade-cabinet.local
```

---

## 3. Raspberry Pi Production Deployment

### 3.1 Hardware Preparation

#### Required Hardware
```bash
# Raspberry Pi 5 setup checklist
□ Raspberry Pi 5 (8GB RAM model recommended)
□ High-endurance microSD card (64GB+ Class 10/U3)
□ USB-C power supply (5V/5A official RPi power supply)
□ HDMI cable for display connection
□ USB keyboard and mouse (for initial setup)
□ Ethernet cable or WiFi configuration
□ USB arcade controllers or GPIO-connected controls
```

#### Optional Hardware
```bash
# Enhanced arcade cabinet setup
□ Dedicated cooling fan or heat sink
□ USB 3.0 external storage for games
□ Audio amplifier for cabinet speakers
□ GPIO-connected arcade control panel
□ Dedicated network switch for local multiplayer
```

### 3.2 Operating System Setup

#### Install Raspberry Pi OS
```bash
# Download and flash Raspberry Pi OS (64-bit)
# Use Raspberry Pi Imager: https://www.raspberrypi.org/software/

# Enable SSH and configure WiFi if needed during imaging
# OR configure after first boot:

sudo raspi-config
# Enable SSH: Interface Options → SSH → Enable
# Configure WiFi: System Options → Wireless LAN
# Enable GPU memory split: Advanced Options → Memory Split → 128
```

#### System Configuration
```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install essential packages
sudo apt install -y \
    git curl wget \
    build-essential \
    python3-pip \
    nodejs npm \
    nginx \
    ufw \
    htop \
    vim

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Configure GPU acceleration for games
echo 'gpu_mem=128' | sudo tee -a /boot/config.txt

# Reboot to apply changes
sudo reboot
```

### 3.3 Application Deployment

#### Download and Setup
```bash
# Create application directory
sudo mkdir -p /opt/arcade-portal
sudo chown $USER:$USER /opt/arcade-portal
cd /opt/arcade-portal

# Clone the repository
git clone --recursive https://github.com/frontiertower/frontier-arcade.git .

# Navigate to portal directory
cd arcade-portal

# Create environment configuration
cp deployment/.env.example deployment/.env
```

#### Environment Configuration (`deployment/.env`)
```bash
# Portal Configuration
PORTAL_NAME="Frontier Arcade"
PORTAL_VERSION="1.0.0"
DEBUG=false
LOG_LEVEL=info

# Database Configuration
DATABASE_URL=sqlite:///data/arcade_portal.db

# Game Configuration
GAMES_DIRECTORY=/opt/arcade-portal
GAME_SCAN_PATHS=/opt/arcade-portal/pacman,/opt/arcade-portal/DinoBlasterRunner,/opt/arcade-portal/Tower-Madness,/opt/arcade-portal/SketchBattles
MAX_CONCURRENT_GAMES=1
GAME_LAUNCH_TIMEOUT=30

# Input Configuration
INPUT_POLLING_RATE=120
CONTROLLER_DEADZONE=0.1
EXIT_BUTTON_COMBINATION=select,start

# Network Configuration
API_HOST=0.0.0.0
API_PORT=8000
FRONTEND_PORT=3000
NGINX_PORT=80

# Monitoring Configuration
MONITORING_ENABLED=true
METRICS_PORT=9090
HEALTH_CHECK_INTERVAL=5

# Security Configuration
ALLOWED_ORIGINS=http://localhost,http://192.168.1.100
```

#### Docker Compose Configuration (`deployment/docker-compose.prod.yml`)
```yaml
version: '3.8'

services:
  portal-api:
    build:
      context: ../api
      dockerfile: Dockerfile
    container_name: arcade-portal-api
    restart: unless-stopped
    environment:
      - ENV=production
    env_file:
      - .env
    volumes:
      - ../data:/app/data
      - ..:/app/games:ro
      - /dev/input:/dev/input
    devices:
      - /dev/input
    privileged: true
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:8000/health"]
      interval: 30s
      timeout: 10s
      retries: 3
      start_period: 40s
    networks:
      - arcade-network
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

  portal-frontend:
    build:
      context: ../frontend
      dockerfile: Dockerfile
    container_name: arcade-portal-frontend
    restart: unless-stopped
    env_file:
      - .env
    depends_on:
      portal-api:
        condition: service_healthy
    networks:
      - arcade-network
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

  nginx:
    image: nginx:alpine
    container_name: arcade-portal-nginx
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf:ro
      - ./ssl:/etc/nginx/ssl:ro
      - ../frontend/static:/var/www/static:ro
    depends_on:
      - portal-api
      - portal-frontend
    networks:
      - arcade-network
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

  input-bridge:
    build:
      context: ../input-bridge
      dockerfile: Dockerfile
    container_name: arcade-input-bridge
    restart: unless-stopped
    env_file:
      - .env
    volumes:
      - /dev/input:/dev/input
    devices:
      - /dev/input
    privileged: true
    depends_on:
      portal-api:
        condition: service_healthy
    networks:
      - arcade-network

networks:
  arcade-network:
    driver: bridge

volumes:
  arcade-data:
    driver: local
```

#### Nginx Configuration (`deployment/nginx.conf`)
```nginx
events {
    worker_connections 1024;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    
    # Logging
    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for"';
    
    access_log /var/log/nginx/access.log main;
    error_log /var/log/nginx/error.log warn;
    
    # Basic settings
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;
    client_max_body_size 50M;
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/javascript application/json;
    
    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=assets:10m rate=50r/s;
    
    # Upstream servers
    upstream portal_api {
        server portal-api:8000;
        keepalive 32;
    }
    
    upstream portal_frontend {
        server portal-frontend:3000;
        keepalive 32;
    }
    
    # Main server block
    server {
        listen 80;
        server_name _;
        
        # Security headers
        add_header X-Frame-Options DENY;
        add_header X-Content-Type-Options nosniff;
        add_header X-XSS-Protection "1; mode=block";
        add_header Referrer-Policy "strict-origin-when-cross-origin";
        
        # Frontend routes
        location / {
            proxy_pass http://portal_frontend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            
            # Handle client-side routing
            try_files $uri $uri/ @frontend;
        }
        
        location @frontend {
            proxy_pass http://portal_frontend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
        
        # API routes
        location /api/ {
            limit_req zone=api burst=20 nodelay;
            
            proxy_pass http://portal_api;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            
            # API timeouts
            proxy_connect_timeout 5s;
            proxy_send_timeout 60s;
            proxy_read_timeout 60s;
        }
        
        # WebSocket upgrade
        location /ws/ {
            proxy_pass http://portal_api;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            
            # WebSocket timeouts
            proxy_read_timeout 86400;
            proxy_send_timeout 86400;
        }
        
        # Static assets
        location /static/ {
            limit_req zone=assets burst=100 nodelay;
            
            alias /var/www/static/;
            expires 30d;
            add_header Cache-Control "public, no-transform";
            
            # CORS for assets
            add_header Access-Control-Allow-Origin "*";
        }
        
        # Health check endpoint
        location /health {
            access_log off;
            return 200 "healthy\n";
            add_header Content-Type text/plain;
        }
        
        # Security: Deny access to hidden files
        location ~ /\. {
            deny all;
        }
    }
}
```

#### Deployment Script (`deployment/scripts/deploy.sh`)
```bash
#!/bin/bash

set -e

# Configuration
DEPLOY_DIR="/opt/arcade-portal"
BACKUP_DIR="/opt/arcade-portal-backups"
LOG_FILE="/var/log/arcade-portal-deploy.log"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Logging function
log() {
    echo "$(date '+%Y-%m-%d %H:%M:%S') - $1" | tee -a "$LOG_FILE"
}

# Error handling
error_exit() {
    echo -e "${RED}Error: $1${NC}" >&2
    log "ERROR: $1"
    exit 1
}

# Success message
success() {
    echo -e "${GREEN}$1${NC}"
    log "SUCCESS: $1"
}

# Warning message
warning() {
    echo -e "${YELLOW}Warning: $1${NC}"
    log "WARNING: $1"
}

# Check if running as non-root user
if [[ $EUID -eq 0 ]]; then
    error_exit "This script should not be run as root"
fi

# Check if Docker is running
if ! docker info >/dev/null 2>&1; then
    error_exit "Docker is not running or not accessible"
fi

# Check if Docker Compose is available
if ! command -v docker-compose >/dev/null 2>&1; then
    error_exit "Docker Compose is not installed"
fi

log "Starting deployment process"

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Backup current deployment if it exists
if [ -d "$DEPLOY_DIR" ]; then
    BACKUP_NAME="backup-$(date +%Y%m%d-%H%M%S)"
    log "Creating backup: $BACKUP_NAME"
    
    # Stop services before backup
    cd "$DEPLOY_DIR/arcade-portal/deployment"
    docker-compose -f docker-compose.prod.yml down || warning "Failed to stop services"
    
    # Create backup
    cp -r "$DEPLOY_DIR" "$BACKUP_DIR/$BACKUP_NAME" || warning "Backup creation failed"
    success "Backup created: $BACKUP_DIR/$BACKUP_NAME"
fi

# Change to deployment directory
cd "$DEPLOY_DIR/arcade-portal/deployment"

# Pull latest changes
log "Updating codebase"
git fetch origin
git reset --hard origin/main || error_exit "Failed to update codebase"

# Build new images
log "Building Docker images"
docker-compose -f docker-compose.prod.yml build || error_exit "Failed to build images"

# Start services
log "Starting services"
docker-compose -f docker-compose.prod.yml up -d || error_exit "Failed to start services"

# Wait for services to be healthy
log "Waiting for services to start"
sleep 30

# Health check
HEALTH_CHECK_URL="http://localhost/health"
MAX_RETRIES=12
RETRY_COUNT=0

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
    if curl -f "$HEALTH_CHECK_URL" >/dev/null 2>&1; then
        success "Health check passed"
        break
    fi
    
    RETRY_COUNT=$((RETRY_COUNT + 1))
    log "Health check attempt $RETRY_COUNT/$MAX_RETRIES failed, retrying..."
    sleep 10
done

if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
    error_exit "Health check failed after $MAX_RETRIES attempts"
fi

# Clean up old Docker images
log "Cleaning up old Docker images"
docker image prune -f || warning "Failed to clean up Docker images"

# Display running services
log "Deployment completed successfully"
docker-compose -f docker-compose.prod.yml ps

success "Arcade Portal deployed successfully!"
log "Deployment process completed"
```

### 3.4 System Service Configuration

#### Systemd Service (`deployment/systemd/arcade-portal.service`)
```ini
[Unit]
Description=Frontier Arcade Portal
Documentation=https://github.com/frontiertower/frontier-arcade
Requires=docker.service
After=docker.service network-online.target
Wants=network-online.target

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/opt/arcade-portal/arcade-portal/deployment
ExecStart=/usr/local/bin/docker-compose -f docker-compose.prod.yml up -d
ExecStop=/usr/local/bin/docker-compose -f docker-compose.prod.yml down
ExecReload=/usr/local/bin/docker-compose -f docker-compose.prod.yml restart
TimeoutStartSec=300
TimeoutStopSec=120

# Restart policy
Restart=on-failure
RestartSec=30

# Security settings
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/opt/arcade-portal

# Resource limits
MemoryLimit=2G
CPUQuota=200%

[Install]
WantedBy=multi-user.target
```

#### Install and Enable Service
```bash
# Copy service file
sudo cp deployment/systemd/arcade-portal.service /etc/systemd/system/

# Reload systemd and enable service
sudo systemctl daemon-reload
sudo systemctl enable arcade-portal.service

# Start the service
sudo systemctl start arcade-portal.service

# Check service status
sudo systemctl status arcade-portal.service
```

### 3.5 Kiosk Mode Setup

#### Auto-login Configuration
```bash
# Enable auto-login for the pi user
sudo raspi-config
# System Options → Boot / Auto Login → Console Autologin

# OR edit directly
sudo nano /etc/systemd/system/getty@tty1.service.d/autologin.conf
```

Add the following content:
```ini
[Service]
ExecStart=
ExecStart=-/sbin/agetty --autologin pi --noclear %I $TERM
```

#### Desktop Environment Setup
```bash
# Install minimal desktop environment
sudo apt install -y \
    raspberrypi-ui-mods \
    chromium-browser \
    unclutter \
    xdotool

# Configure desktop autostart
mkdir -p ~/.config/autostart

# Create autostart entry for kiosk mode
cat > ~/.config/autostart/arcade-portal.desktop << 'EOF'
[Desktop Entry]
Type=Application
Name=Arcade Portal Kiosk
Exec=/home/pi/start-kiosk.sh
Hidden=false
NoDisplay=false
X-GNOME-Autostart-enabled=true
EOF
```

#### Kiosk Startup Script (`~/start-kiosk.sh`)
```bash
#!/bin/bash

# Wait for network and services to be ready
sleep 10

# Hide cursor
unclutter -idle 0 &

# Disable screen blanking
xset s off
xset -dpms
xset s noblank

# Start chromium in kiosk mode
chromium-browser \
  --kiosk \
  --no-sandbox \
  --disable-infobars \
  --disable-session-crashed-bubble \
  --disable-translate \
  --no-first-run \
  --fast \
  --fast-start \
  --disable-features=TranslateUI \
  --disk-cache-dir=/tmp/cache \
  --aggressive-cache-discard \
  --noerrdialogs \
  --disable-component-extensions-with-background-pages \
  --autoplay-policy=no-user-gesture-required \
  http://localhost
```

Make the script executable:
```bash
chmod +x ~/start-kiosk.sh
```

---

## 4. Monitoring and Maintenance

### 4.1 System Monitoring

#### Log Management
```bash
# View portal logs
docker-compose -f deployment/docker-compose.prod.yml logs -f

# View specific service logs
docker-compose -f deployment/docker-compose.prod.yml logs -f portal-api

# System logs
sudo journalctl -u arcade-portal.service -f

# Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

#### Performance Monitoring
```bash
# System resource usage
htop

# Docker container stats
docker stats

# Disk usage
df -h
du -sh /opt/arcade-portal/*

# Memory usage
free -h

# CPU temperature (Raspberry Pi)
vcgencmd measure_temp
```

#### Health Check Script (`deployment/scripts/health-check.sh`)
```bash
#!/bin/bash

# Health check script for arcade portal

echo "=== Arcade Portal Health Check ==="
echo "Timestamp: $(date)"
echo

# Check if services are running
echo "Checking Docker services..."
docker-compose -f /opt/arcade-portal/arcade-portal/deployment/docker-compose.prod.yml ps

echo

# Check API health
echo "Checking API health..."
API_HEALTH=$(curl -s -o /dev/null -w "%{http_code}" http://localhost/health)
if [ "$API_HEALTH" = "200" ]; then
    echo "✅ API is healthy"
else
    echo "❌ API health check failed (HTTP $API_HEALTH)"
fi

# Check frontend
echo "Checking frontend..."
FRONTEND_HEALTH=$(curl -s -o /dev/null -w "%{http_code}" http://localhost)
if [ "$FRONTEND_HEALTH" = "200" ]; then
    echo "✅ Frontend is accessible"
else
    echo "❌ Frontend check failed (HTTP $FRONTEND_HEALTH)"
fi

# Check disk space
echo
echo "Checking disk space..."
DISK_USAGE=$(df /opt/arcade-portal | tail -1 | awk '{print $5}' | sed 's/%//')
if [ "$DISK_USAGE" -lt 80 ]; then
    echo "✅ Disk usage is normal ($DISK_USAGE%)"
else
    echo "⚠️  Disk usage is high ($DISK_USAGE%)"
fi

# Check memory usage
echo "Checking memory usage..."
MEMORY_USAGE=$(free | grep Mem | awk '{printf "%.0f", $3/$2 * 100.0}')
if [ "$MEMORY_USAGE" -lt 80 ]; then
    echo "✅ Memory usage is normal ($MEMORY_USAGE%)"
else
    echo "⚠️  Memory usage is high ($MEMORY_USAGE%)"
fi

# Check CPU temperature (Raspberry Pi)
if command -v vcgencmd >/dev/null 2>&1; then
    echo "Checking CPU temperature..."
    CPU_TEMP=$(vcgencmd measure_temp | cut -d= -f2 | cut -d\' -f1)
    if (( $(echo "$CPU_TEMP < 70" | bc -l) )); then
        echo "✅ CPU temperature is normal (${CPU_TEMP}°C)"
    else
        echo "⚠️  CPU temperature is high (${CPU_TEMP}°C)"
    fi
fi

echo
echo "=== Health Check Complete ==="
```

### 4.2 Backup and Recovery

#### Automated Backup Script (`deployment/scripts/backup.sh`)
```bash
#!/bin/bash

BACKUP_DIR="/opt/arcade-portal-backups"
RETENTION_DAYS=7
DATE=$(date +%Y%m%d-%H%M%S)

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Create backup
tar -czf "$BACKUP_DIR/arcade-portal-backup-$DATE.tar.gz" \
    --exclude='*.log' \
    --exclude='node_modules' \
    --exclude='.git' \
    --exclude='__pycache__' \
    /opt/arcade-portal

# Remove old backups
find "$BACKUP_DIR" -name "arcade-portal-backup-*.tar.gz" -mtime +$RETENTION_DAYS -delete

echo "Backup created: arcade-portal-backup-$DATE.tar.gz"
```

#### Recovery Procedure
```bash
# Stop services
sudo systemctl stop arcade-portal

# Restore from backup
cd /opt
sudo rm -rf arcade-portal
sudo tar -xzf arcade-portal-backups/arcade-portal-backup-YYYYMMDD-HHMMSS.tar.gz

# Fix permissions
sudo chown -R pi:pi arcade-portal

# Start services
sudo systemctl start arcade-portal
```

### 4.3 Update Procedures

#### Update Script (`deployment/scripts/update.sh`)
```bash
#!/bin/bash

set -e

echo "Starting arcade portal update..."

# Change to deployment directory
cd /opt/arcade-portal/arcade-portal/deployment

# Create backup before update
./scripts/backup.sh

# Pull latest changes
git fetch origin
git reset --hard origin/main

# Rebuild and restart services
docker-compose -f docker-compose.prod.yml down
docker-compose -f docker-compose.prod.yml build --no-cache
docker-compose -f docker-compose.prod.yml up -d

# Wait for services to start
sleep 30

# Run health check
./scripts/health-check.sh

echo "Update completed successfully!"
```

#### Automated Updates (Cron)
```bash
# Edit crontab
crontab -e

# Add entries for automated maintenance
# Daily backup at 2 AM
0 2 * * * /opt/arcade-portal/arcade-portal/deployment/scripts/backup.sh

# Weekly update at 3 AM on Sundays
0 3 * * 0 /opt/arcade-portal/arcade-portal/deployment/scripts/update.sh

# Daily health check at 6 AM
0 6 * * * /opt/arcade-portal/arcade-portal/deployment/scripts/health-check.sh
```

---

## 5. Security Configuration

### 5.1 Firewall Setup

```bash
# Enable UFW firewall
sudo ufw enable

# Allow SSH (if needed for remote management)
sudo ufw allow 22/tcp

# Allow HTTP traffic
sudo ufw allow 80/tcp

# Allow HTTPS traffic (if SSL is configured)
sudo ufw allow 443/tcp

# Allow local network access only
sudo ufw allow from 192.168.1.0/24

# Check firewall status
sudo ufw status
```

### 5.2 SSL Configuration (Optional)

#### Generate Self-Signed Certificate
```bash
# Create SSL directory
mkdir -p deployment/ssl

# Generate certificate
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
    -keyout deployment/ssl/arcade-portal.key \
    -out deployment/ssl/arcade-portal.crt \
    -subj "/C=US/ST=CA/L=San Francisco/O=Frontier Tower/CN=arcade.local"
```

#### Update Nginx for HTTPS
Add to nginx.conf:
```nginx
server {
    listen 443 ssl http2;
    server_name _;
    
    ssl_certificate /etc/nginx/ssl/arcade-portal.crt;
    ssl_certificate_key /etc/nginx/ssl/arcade-portal.key;
    
    # SSL settings
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    
    # Your existing location blocks here...
}

# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name _;
    return 301 https://$server_name$request_uri;
}
```

---

## 6. Troubleshooting

### 6.1 Common Issues

#### Service Won't Start
```bash
# Check Docker daemon
sudo systemctl status docker

# Check Docker Compose syntax
docker-compose -f deployment/docker-compose.prod.yml config

# Check logs
docker-compose -f deployment/docker-compose.prod.yml logs

# Check disk space
df -h

# Check permissions
ls -la /opt/arcade-portal
```

#### Game Launch Issues
```bash
# Check game directories
ls -la /opt/arcade-portal/

# Check Python game dependencies
cd pacman && python -c "import pygame; print('pygame OK')"

# Check input devices
ls -la /dev/input/

# Check container permissions
docker exec -it arcade-portal-api ls -la /dev/input/
```

#### Network Issues
```bash
# Check port bindings
netstat -tlnp | grep ':80\|:8000\|:3000'

# Check firewall
sudo ufw status

# Test internal connectivity
docker exec -it arcade-portal-nginx curl -f http://portal-api:8000/health
```

### 6.2 Performance Optimization

#### Raspberry Pi Optimization
```bash
# Increase GPU memory split
echo 'gpu_mem=128' | sudo tee -a /boot/config.txt

# Enable memory cgroup
echo 'cgroup_enable=memory cgroup_memory=1' | sudo tee -a /boot/cmdline.txt

# Optimize SD card performance
echo 'vm.swappiness=1' | sudo tee -a /etc/sysctl.conf

# Reboot to apply changes
sudo reboot
```

#### Docker Optimization
```bash
# Limit container resources in docker-compose.prod.yml
services:
  portal-api:
    deploy:
      resources:
        limits:
          memory: 512M
          cpus: '1.0'
        reservations:
          memory: 256M
          cpus: '0.5'
```

This comprehensive deployment guide provides everything needed to successfully deploy the Frontier Arcade Portal in production environments, with particular focus on Raspberry Pi arcade cabinet deployments.