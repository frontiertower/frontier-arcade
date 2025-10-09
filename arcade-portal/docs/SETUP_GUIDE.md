# 🚀 Arcade Portal Setup Guide

This guide covers setting up the Frontier Arcade Portal from scratch.

---

## Prerequisites

- **Git** (for cloning repositories)
- **Node.js 20+** (for frontend development)
- **Internet connection** (for downloading dependencies)

**Note:** Python and package management are handled automatically by the setup script via `uv`.

---

## Automated Setup (Recommended)

The automated setup script handles everything for you:

### 1. Clone the Repository

```bash
git clone https://github.com/frontiertower/frontier-arcade.git
cd frontier-arcade
```

### 2. Run the Setup Script

```bash
bash setup_frontier_arcade.sh
```

### What the Script Does

The setup script performs these steps automatically:

#### Step 1: Clone Game Submodules
```bash
git submodule update --init --recursive
```
Clones all game repositories:
- DinoBlasterRunner
- Pac-Man
- SketchBattles
- Tower-Madness

#### Step 2: Install uv Package Manager
- Checks if `uv` is already installed
- If not, downloads and installs it via: `curl -LsSf https://astral.sh/uv/install.sh | sh`
- **Refreshes your shell** with `exec $SHELL` to update PATH across sessions
- This ensures `uv` command is available in future terminals

#### Step 3: Install Python 3.12.10
```bash
uv python install 3.12.10
```
Downloads and installs the exact Python version needed.

#### Step 4: Create Root Virtual Environment
```bash
uv venv
```
Creates `.venv` in the root directory for shared tools.

#### Step 5: Setup Arcade Portal API
```bash
cd arcade-portal/api
uv venv
uv pip install -e .
```
- Creates dedicated virtual environment for the API
- Installs all Python dependencies including:
  - FastAPI
  - uvicorn
  - pydantic
  - psutil
  - sse-starlette

### 3. Follow On-Screen Instructions

After setup completes, the script provides clear next steps:

1. Start the backend API server
2. Start the frontend development server
3. Access the portal

---

## Running the Portal

### Start Backend (Terminal 1)

```bash
cd arcade-portal/api
source .venv/bin/activate
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

**Output:**
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

### Start Frontend (Terminal 2)

```bash
cd arcade-portal/frontend
npm install  # First time only
npm run dev
```

**Output:**
```
VITE v5.x.x  ready in XXX ms

➜  Local:   http://localhost:5173/
➜  Network: http://192.168.x.x:5173/
```

---

## Access Points

Once both servers are running:

| Service | URL | Description |
|---------|-----|-------------|
| **Portal Home** | http://localhost:5173 | Main game browser interface |
| **Admin Dashboard** | http://localhost:5173/admin | Real-time system metrics and monitoring |
| **API Documentation** | http://localhost:8000/docs | Interactive FastAPI Swagger docs |
| **Health Check** | http://localhost:8000/api/v1/health | System health endpoint |
| **Metrics Stream** | http://localhost:8000/api/v1/stream/metrics | SSE real-time metrics |

---

## Manual Setup (Alternative)

If you prefer manual setup or need more control:

### 1. Clone Repository and Submodules

```bash
git clone https://github.com/frontiertower/frontier-arcade.git
cd frontier-arcade
git submodule update --init --recursive
```

### 2. Install uv

```bash
curl -LsSf https://astral.sh/uv/install.sh | sh
exec $SHELL  # Refresh shell to update PATH
```

### 3. Install Python

```bash
uv python install 3.12.10
```

### 4. Setup API

```bash
cd arcade-portal/api
uv venv
source .venv/bin/activate
uv pip install -e .
```

### 5. Setup Frontend

```bash
cd arcade-portal/frontend
npm install
```

---

## Verifying Installation

### Check Backend Health

```bash
curl http://localhost:8000/api/v1/health | python -m json.tool
```

**Expected Output:**
```json
{
  "status": "ok",
  "cached_at": null,
  "running_games": {},
  "system": {
    "cpu_percent": 15.3,
    "memory_percent": 65.2,
    "disk_percent": 45.8,
    "process_count": 0,
    "timestamp": "2025-10-09T12:00:00"
  }
}
```

### Check Frontend

Visit http://localhost:5173 in your browser. You should see:
- Frontier Arcade Portal homepage
- Game grid with discovered games
- Navigation working properly

### Check Admin Dashboard

Visit http://localhost:5173/admin to see:
- Live system metrics (CPU, Memory, Disk)
- Real-time connection status indicator (green dot when connected)
- Running processes table (if any games are running)
- Alert notifications (if any critical conditions)

---

## Troubleshooting

### Script Issues

**Problem:** `exec $SHELL` causes script to restart
- **Solution:** This is expected behavior. The script restarts your shell to refresh PATH. Simply run the script again - it will detect existing installations and continue.

**Problem:** Submodules not cloning
- **Solution:** Manually clone: `git submodule update --init --recursive`

**Problem:** uv not found after installation
- **Solution:** Restart your terminal or run: `export PATH="$HOME/.local/bin:$PATH"`

### Backend Issues

**Problem:** Module not found errors
- **Solution:** Ensure you're in the correct venv: `source arcade-portal/api/.venv/bin/activate`
- Check installation: `uv pip list`

**Problem:** Port 8000 already in use
- **Solution:** Kill existing process: `lsof -ti:8000 | xargs kill -9`
- Or use different port: `uvicorn app.main:app --port 8001`

**Problem:** Permission errors
- **Solution:** Don't use `sudo` - all installations should be in user space

### Frontend Issues

**Problem:** npm install fails
- **Solution:** Check Node.js version: `node --version` (need 20+)
- Clear cache: `npm cache clean --force`

**Problem:** Port 5173 already in use
- **Solution:** Kill process: `lsof -ti:5173 | xargs kill -9`
- Or frontend will automatically use next available port

**Problem:** Vite build errors
- **Solution:** Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`

---

## Development Workflow

### Making Changes

**Backend Changes:**
1. Edit files in `arcade-portal/api/app/`
2. Uvicorn auto-reloads on file changes
3. Check logs in terminal for errors

**Frontend Changes:**
1. Edit files in `arcade-portal/frontend/src/`
2. Vite hot-reloads automatically
3. Check browser console for errors

### Running Tests

**Backend:**
```bash
cd arcade-portal/api
source .venv/bin/activate
python -m pytest tests/ -v
```

**Frontend:**
```bash
cd arcade-portal/frontend
npm test
```

### Adding Dependencies

**Backend (Python):**
```bash
cd arcade-portal/api
source .venv/bin/activate
uv pip install package-name
# Update pyproject.toml if needed
```

**Frontend (npm):**
```bash
cd arcade-portal/frontend
npm install package-name
```

---

## Production Deployment

For production deployment, see:
- `DOCKER_SETUP.md` - Docker containerization guide
- `Makefile` - Build and deployment commands

Quick production build:
```bash
make docker-prod
```

---

## Getting Help

- **Documentation:** See `arcade-portal/docs/` directory
- **Issues:** https://github.com/frontiertower/frontier-arcade/issues
- **API Docs:** http://localhost:8000/docs (when running)

---

## Next Steps

Once setup is complete:

1. ✅ Verify both servers are running
2. ✅ Check the admin dashboard shows live metrics
3. ✅ Browse available games in the portal
4. ✅ Try launching a web game (if available)
5. ✅ Review the API documentation

Happy gaming! 🎮
