# 🎮 Frontier Arcade Portal

**The ultimate full-screen game selection and management system for arcade cabinets**

A modern, professional-grade portal system designed for cross-platform development and arcade cabinet deployment. Develop on macOS, Windows, or Linux, then deploy to Raspberry Pi hardware. Built with FastAPI, SvelteKit, and Docker for maximum performance and reliability.

---

## 🚀 Quick Start

### For Development (Any Platform)
```bash
# Clone the repository
git clone --recursive https://github.com/frontiertower/frontier-arcade.git
cd frontier-arcade/arcade-portal

# Auto-setup for your platform (macOS/Windows/Linux)
make setup-dev

# Start development servers
make dev

# Open browser to http://localhost:3000
```

### For Raspberry Pi Production
```bash
# Prerequisites: Raspberry Pi 5 (8GB RAM), Docker, controllers, 1920x1080+ display

# Clone and configure
git clone --recursive https://github.com/frontiertower/frontier-arcade.git
cd frontier-arcade/arcade-portal
cp deployment/.env.example deployment/.env

# Deploy with Docker Compose
cd deployment
docker-compose -f docker-compose.prod.yml up -d

# Enable kiosk mode
sudo systemctl enable arcade-portal
```

### Quick Development Start by Platform

#### macOS (30 seconds)
```bash
# Requires: Homebrew
git clone --recursive https://github.com/frontiertower/frontier-arcade.git
cd frontier-arcade/arcade-portal && make setup-dev && make dev
```

#### Windows (PowerShell)
```powershell
# Requires: Chocolatey or manual Docker/Node.js install
git clone --recursive https://github.com/frontiertower/frontier-arcade.git
cd frontier-arcade/arcade-portal && make setup-dev && make dev
```

#### Linux (Ubuntu/Debian)
```bash
# Auto-installs dependencies
git clone --recursive https://github.com/frontiertower/frontier-arcade.git
cd frontier-arcade/arcade-portal && make setup-dev && make dev
```

---

## 📋 System Overview

### Architecture
- **Frontend**: SvelteKit with TailwindCSS for responsive UI
- **Backend**: FastAPI with async support for high performance
- **Input System**: Web Gamepad API bridge with pygame integration
- **Deployment**: Docker containers with systemd integration
- **Storage**: SQLite for local data, file system for game assets

### Key Features
- ✅ **Full-screen portal** with arcade-optimized navigation
- ✅ **Python game integration** (pygame-based games)
- ✅ **Web game support** with iframe embedding
- ✅ **Real-time controller input** via Web Gamepad API
- ✅ **Process management** with automatic recovery
- ✅ **Health monitoring** and system diagnostics
- ✅ **Kiosk mode** for dedicated arcade cabinet deployment
- ✅ **Production-ready** with logging, backups, and updates

### Supported Games
The portal automatically discovers and integrates with:
- **Pac-Man Clone** (Python/pygame)
- **Dino Blaster Runner** (Python/pygame)  
- **Tower Madness** (Python/pygame)
- **Sketch Battles** (Next.js/React web app)

---

## 📚 Documentation

### Core Documentation
- **[Technical Requirements](docs/requirements/TECHNICAL_REQUIREMENTS.md)** - Complete system requirements and specifications
- **[System Architecture](docs/architecture/SYSTEM_ARCHITECTURE.md)** - Detailed architecture design and component interaction
- **[API Specification](docs/api/API_SPECIFICATION.md)** - Complete REST API and WebSocket documentation
- **[Development Guide](docs/development/DEVELOPMENT_GUIDE.md)** - Setup instructions and development workflow
- **[Deployment Guide](docs/deployment/DEPLOYMENT_GUIDE.md)** - Production deployment and maintenance procedures

### Quick Reference
- **API Base URL**: `http://localhost:8000/api/v1`
- **Frontend URL**: `http://localhost:3000` (dev) / `http://localhost` (production)
- **WebSocket**: `ws://localhost:8000/ws`
- **Health Check**: `http://localhost/health`

---

## 🎯 Game Integration

### Adding New Games

#### Python Games
1. Place game directory in `/games/` folder
2. Ensure `main.py` exists as entry point
3. Add optional `game_metadata.json`:
```json
{
  "name": "My Awesome Game",
  "description": "An amazing arcade experience",
  "players": "1-2", 
  "controls_required": ["joystick", "buttons"],
  "metadata": {
    "genre": "action",
    "difficulty": "medium"
  }
}
```

#### Web Games
1. Place game directory with `package.json`
2. Configure exit URL callback:
```javascript
const exitURL = `${portalBaseURL}/api/game/exit?session=${sessionId}`;
window.location.href = exitURL;
```

### Controller Integration
Games receive standardized input mapping:
- **D-pad/Joystick**: Arrow keys or WASD
- **Primary Action**: Space bar or Enter
- **Secondary Action**: Shift or Ctrl  
- **Exit Combination**: Select + Start buttons

---

## 🛠️ Development

### Cross-Platform Development
**Develop Anywhere, Deploy Everywhere** - Build on macOS, Windows, or Linux and deploy seamlessly to Raspberry Pi.

```bash
# Universal setup (auto-detects your platform)
make setup-dev     # Installs platform-specific dependencies

# Development workflow
make dev          # Start development servers
make test         # Run cross-platform tests
make format       # Code formatting
make health       # Health check

# Platform-specific optimizations
make dev-native   # Native development (fastest)
make dev-docker   # Docker development (consistent)
```

### Development Features
- 🔄 **Hot Reload**: Instant changes on all platforms
- 🎮 **Controller Testing**: Web Gamepad API testing across browsers
- 🐳 **Docker Integration**: Multi-architecture container support
- 🧪 **Cross-Platform CI**: Automated testing on macOS, Windows, Linux
- 📦 **Apple Silicon**: Optimized for M1/M2/M3 Macs
- 🚀 **Fast Iteration**: Sub-second rebuilds and reloads

### Project Structure
```
arcade-portal/
├── api/                 # FastAPI backend service
├── frontend/           # SvelteKit portal interface
├── input-bridge/       # Controller input management
├── deployment/         # Docker and production configs
├── tests/             # Integration tests
└── docs/              # Comprehensive documentation
```

### Technology Stack
- **Backend**: Python 3.11+, FastAPI, SQLAlchemy, Web Gamepad API
- **Frontend**: SvelteKit, TypeScript, TailwindCSS
- **Input System**: Web Gamepad API (primary), pygame fallback
- **Infrastructure**: Docker (multi-arch), Nginx, systemd
- **Database**: SQLite (production), PostgreSQL (multi-cabinet)
- **Development**: Cross-platform (macOS/Windows/Linux)
- **Deployment**: Raspberry Pi 5, ARM64 optimization
- **Monitoring**: Prometheus metrics, structured logging

---

## 🔧 Configuration

### Environment Variables
```bash
# Portal Configuration
PORTAL_NAME="Frontier Arcade"
DEBUG=false
LOG_LEVEL=info

# Game Configuration  
GAMES_DIRECTORY=/opt/arcade-portal
MAX_CONCURRENT_GAMES=1
GAME_LAUNCH_TIMEOUT=30

# Input Configuration
INPUT_POLLING_RATE=120
CONTROLLER_DEADZONE=0.1
EXIT_BUTTON_COMBINATION=select,start

# Network Configuration
API_PORT=8000
FRONTEND_PORT=3000
NGINX_PORT=80
```

### Game Discovery
The system automatically scans configured directories for:
- Python games with `main.py` entry point
- Web games with `package.json` configuration
- External executables (future support)

---

## 📊 Monitoring and Maintenance

### Health Monitoring
```bash
# Check system health
./deployment/scripts/health-check.sh

# View logs
docker-compose logs -f

# Monitor resources
docker stats
```

### Backup and Recovery
```bash
# Create backup
./deployment/scripts/backup.sh

# Restore from backup
sudo systemctl stop arcade-portal
cd /opt && sudo tar -xzf arcade-portal-backups/backup-*.tar.gz
sudo systemctl start arcade-portal
```

### Updates
```bash
# Update system
./deployment/scripts/update.sh

# Manual update
git pull origin main
docker-compose build --no-cache
docker-compose up -d
```

---

## 🔒 Security

### Production Security
- Container isolation with resource limits
- Process sandboxing for games
- Firewall configuration with UFW
- Input validation and sanitization
- No external network access for Python games
- Structured logging without sensitive data

### Network Security
```bash
# Configure firewall
sudo ufw enable
sudo ufw allow 80/tcp
sudo ufw allow from 192.168.1.0/24
```

---

## 🚨 Troubleshooting

### Common Issues

#### Portal Won't Start
```bash
# Check Docker service
sudo systemctl status docker

# Check logs
docker-compose logs portal-api

# Check disk space
df -h
```

#### Controllers Not Working
```bash
# Check input devices
ls -la /dev/input/

# Test controller access
docker exec -it arcade-portal-api python -c "import pygame; pygame.joystick.init(); print(f'Controllers: {pygame.joystick.get_count()}')"
```

#### Games Won't Launch
```bash
# Check game directory permissions
ls -la /opt/arcade-portal/

# Check Python dependencies
cd pacman && python -c "import pygame; print('OK')"

# Check container logs
docker-compose logs portal-api | grep -i error
```

### Performance Optimization

#### Raspberry Pi Tuning
```bash
# Increase GPU memory
echo 'gpu_mem=128' | sudo tee -a /boot/config.txt

# Optimize memory management
echo 'vm.swappiness=1' | sudo tee -a /etc/sysctl.conf

# Reboot to apply
sudo reboot
```

---

## 🤝 Contributing

### Development Workflow
1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Make changes and test thoroughly
4. Commit changes: `git commit -m 'feat: add amazing feature'`
5. Push to branch: `git push origin feature/amazing-feature`
6. Create Pull Request

### Code Standards
- **Python**: Black formatting, isort imports, mypy type checking
- **TypeScript**: ESLint rules, Prettier formatting
- **Commits**: Conventional commit messages
- **Testing**: Unit tests required for new features

### Testing
```bash
# Run all tests
make test

# Run specific test suites
cd api && poetry run pytest
cd frontend && npm run test

# Integration tests
cd tests && python -m pytest test_integration.py
```

---

## 📄 License

This project is part of the Frontier Arcade collection, built for the Frontier Tower community in San Francisco. 

**Built with ♥ for the arcade gaming community**

---

## 📞 Support

- **Issues**: Create issues in this repository
- **Discussions**: Use GitHub Discussions for questions
- **Arcade Hardware**: Contact Frontier Tower tech team
- **Documentation**: Check the `/docs` directory for detailed guides

---

## 🎖️ Acknowledgments

- **Frontier Tower Community** - For inspiring this project
- **Pygame Community** - For excellent game development tools
- **SvelteKit Team** - For the amazing frontend framework
- **Docker Team** - For containerization technology
- **Raspberry Pi Foundation** - For affordable computing hardware

---

**Ready to transform your arcade cabinet? Let's build something amazing! 🚀**