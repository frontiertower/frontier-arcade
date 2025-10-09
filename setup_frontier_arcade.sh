#!/bin/bash

set -e  # Exit on error

echo "========================================"
echo "Frontier Arcade Setup Script"
echo "========================================"
echo ""

# Step 1: Clone all game submodules
echo "[1/5] Cloning game submodules..."
if [ -d ".git" ]; then
    git submodule update --init --recursive
    echo "✓ Submodules cloned/updated"
else
    echo "⚠ Warning: Not a git repository, skipping submodule initialization"
fi
echo ""

# Step 2: Install uv if not already installed
echo "[2/5] Installing uv package manager..."
if command -v uv &> /dev/null; then
    echo "✓ uv already installed ($(uv --version))"
else
    curl -LsSf https://astral.sh/uv/install.sh | sh

    # Add uv to PATH for this session
    export PATH="$HOME/.local/bin:$PATH"

    echo ""
    echo "✓ uv installed successfully"
    echo "⚠ Refreshing shell to update PATH..."
    echo ""

    # Exec shell to refresh PATH across sessions
    # This ensures uv is available in future terminal sessions
    exec $SHELL
fi
echo ""

# Step 3: Install Python 3.12.10
echo "[3/5] Installing Python 3.12.10 with uv..."
uv python install 3.12.10
echo "✓ Python 3.12.10 installed"
echo ""

# Step 4: Create virtual environment in root (for shared tools)
echo "[4/5] Creating root virtual environment..."
if [ -d ".venv" ]; then
    echo "✓ Virtual environment already exists"
else
    uv venv
    echo "✓ Virtual environment created"
fi
echo ""

# Step 5: Setup arcade-portal API
echo "[5/5] Setting up Arcade Portal API..."
cd arcade-portal/api

if [ -d ".venv" ]; then
    echo "✓ API virtual environment already exists"
else
    echo "Creating API virtual environment..."
    uv venv
fi

echo "Installing API dependencies..."
uv pip install -e .

cd ../..
echo "✓ API setup complete"
echo ""

echo "========================================"
echo "✅ Setup Complete!"
echo "========================================"
echo ""
echo "Next steps:"
echo ""
echo "1. Activate the API virtual environment:"
echo "   cd arcade-portal/api"
echo "   source .venv/bin/activate"
echo ""
echo "2. Run the backend server:"
echo "   uvicorn app.main:app --reload"
echo ""
echo "3. In a new terminal, run the frontend:"
echo "   cd arcade-portal/frontend"
echo "   npm install"
echo "   npm run dev"
echo ""
echo "4. Access the portal:"
echo "   Frontend: http://localhost:5173"
echo "   API: http://localhost:8000"
echo "   Admin: http://localhost:5173/admin"
echo ""
