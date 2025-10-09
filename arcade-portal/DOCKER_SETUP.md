# 🐳 Docker Setup Guide

Complete Docker configuration for Frontier Arcade Portal development and deployment.

## Quick Start

### Development Mode (Hot Reload)
```bash
# Start entire stack with hot reload
make docker-dev

# Or using docker-compose directly
docker-compose -f docker-compose.dev.yml up --build
```

Access:
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Storybook: http://localhost:6006

### Production Mode
```bash
# Build and start production containers
make docker-prod

# Or using docker-compose directly
docker-compose up --build
```

## Environment Setup

1. Copy the example environment file:
```bash
cp .env.example .env
```

2. Update `.env` with your configuration:
```bash
# Required: Path to games directory
GAMES_PATH=/path/to/your/games

# Optional: Backend API URL
PUBLIC_API_URL=http://localhost:8000
```

## Available Commands

### Using Makefile (Recommended)
```bash
make docker-dev          # Start development environment
make docker-prod         # Start production environment
make docker-build        # Build images
make docker-down         # Stop all containers
make pi-deploy           # Prepare for Raspberry Pi deployment
```

### Using docker-compose directly

**Development:**
```bash
# Start development stack
docker-compose -f docker-compose.dev.yml up

# Rebuild and start
docker-compose -f docker-compose.dev.yml up --build

# Stop
docker-compose -f docker-compose.dev.yml down
```

**Production:**
```bash
# Start production stack
docker-compose up

# Rebuild and start
docker-compose up --build

# Stop
docker-compose down
```

## Architecture

### Development Setup
- **Frontend**: Hot reload enabled, mounts `src/` directory
- **Backend**: Hot reload with uvicorn, mounts `app/` directory
- **Network**: Isolated `arcade-dev-network`

### Production Setup
- **Frontend**: Multi-stage build, optimized for size
- **Backend**: Production-ready with uv package manager
- **Network**: Isolated `arcade-network`

## Volume Mounts

### Development
- Frontend source code: `./frontend/src` → `/app/src`
- Backend source code: `./api/app` → `/app/app`
- Games directory: `${GAMES_PATH}` → `/games` (read-only)

### Production
- Games directory only: `${GAMES_PATH}` → `/games` (read-only)

## Ports

| Service | Development | Production |
|---------|-------------|------------|
| Frontend | 3000 | 3000 |
| Backend | 8000 | 8000 |
| Storybook | 6006 | - |

## Troubleshooting

### Port already in use
```bash
# Find process using port 3000
lsof -i :3000

# Stop existing containers
make docker-down
```

### Build issues
```bash
# Clean rebuild
docker-compose down -v
docker-compose build --no-cache
docker-compose up
```

### Hot reload not working
Ensure source directories are correctly mounted in `docker-compose.dev.yml`:
```yaml
volumes:
  - ./frontend/src:/app/src
  - ./api/app:/app/app
```

### Games not appearing
1. Verify `GAMES_PATH` in `.env` points to correct directory
2. Check volume mount in docker-compose:
```bash
docker-compose exec api ls -la /games
```

## Raspberry Pi Deployment

1. Build production images:
```bash
make pi-deploy
```

2. Transfer to Raspberry Pi:
```bash
# Save images
docker save arcade-portal-frontend:latest | gzip > frontend.tar.gz
docker save arcade-portal-api:latest | gzip > api.tar.gz

# Copy to Pi
scp frontend.tar.gz api.tar.gz docker-compose.yml pi@raspberrypi.local:~/arcade/

# Load on Pi
docker load < frontend.tar.gz
docker load < api.tar.gz
docker-compose up -d
```

## Performance Optimization

### Image Size
- Frontend production: ~100MB (multi-stage build)
- Backend production: ~150MB (Python slim)

### Build Cache
Docker uses layer caching. To optimize:
1. Dependencies are installed before copying source code
2. Use `.dockerignore` to exclude unnecessary files
3. Multi-stage builds separate build and runtime environments

## Development Tips

1. **Logs**: View real-time logs
```bash
docker-compose -f docker-compose.dev.yml logs -f
```

2. **Shell Access**: Access container shell
```bash
docker-compose exec frontend sh
docker-compose exec api bash
```

3. **Rebuild Single Service**:
```bash
docker-compose up -d --build frontend
```

## Next Steps

- Set up CI/CD with GitHub Actions
- Add health checks to docker-compose
- Configure reverse proxy (nginx) for production
- Set up container monitoring
