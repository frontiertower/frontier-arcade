#!/bin/bash

set -e  # Exit on error

echo "Installing uv..."
curl -LsSf https://astral.sh/uv/install.sh | sh

# Add uv to PATH for this session
export PATH="$HOME/.local/bin:$PATH"

echo "Installing Python 3.12.10 with uv..."
uv python install 3.12.10

echo "Creating virtual environment..."
uv venv

echo "Installing requirements..."
uv pip install -r requirements.txt

echo "Setup complete! To activate the virtual environment, run:"
echo "source .venv/bin/activate"
