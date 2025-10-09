# Frontier Arcade Portal - Development Makefile
# Cross-platform development workflows

.PHONY: help install dev build test clean docker-dev docker-prod storybook lint format

# Default target
help:
	@echo "🎮 Frontier Arcade Portal - Development Commands"
	@echo ""
	@echo "Setup & Installation:"
	@echo "  make install          Install all dependencies (frontend + backend)"
	@echo "  make install-frontend Install frontend dependencies"
	@echo "  make install-backend  Install backend dependencies"
	@echo ""
	@echo "Development:"
	@echo "  make dev              Run both frontend and backend in development mode"
	@echo "  make dev-frontend     Run frontend development server"
	@echo "  make dev-backend      Run backend development server"
	@echo "  make storybook        Run Storybook for component development"
	@echo ""
	@echo "Docker:"
	@echo "  make docker-dev       Run full stack in Docker (development mode)"
	@echo "  make docker-prod      Run full stack in Docker (production mode)"
	@echo "  make docker-build     Build Docker images"
	@echo "  make docker-down      Stop Docker containers"
	@echo ""
	@echo "Testing & Quality:"
	@echo "  make test             Run all tests"
	@echo "  make test-frontend    Run frontend tests"
	@echo "  make test-backend     Run backend tests"
	@echo "  make lint             Run linters"
	@echo "  make format           Format code"
	@echo ""
	@echo "Build & Deploy:"
	@echo "  make build            Build for production"
	@echo "  make clean            Clean build artifacts"

# Installation
install: install-frontend install-backend
	@echo "✅ All dependencies installed"

install-frontend:
	@echo "📦 Installing frontend dependencies..."
	cd frontend && npm ci

install-backend:
	@echo "📦 Installing backend dependencies..."
	cd api && uv pip install -e ".[dev]"

# Development
dev:
	@echo "🚀 Starting development servers..."
	@echo "This will start API and frontend natively for best performance"
	@echo ""
	@$(MAKE) -j2 dev-frontend dev-backend

dev-frontend:
	@echo "🎨 Starting frontend dev server on http://localhost:3000"
	cd frontend && npm run dev -- --port 3000 --host 0.0.0.0

dev-backend:
	@echo "⚡ Starting backend API on http://localhost:8000"
	cd api && source .venv/bin/activate && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

storybook:
	@echo "📚 Starting Storybook on http://localhost:6006"
	cd frontend && npm run storybook

# Docker Development
docker-dev:
	@echo "🐳 Starting Docker development environment..."
	docker-compose -f docker-compose.dev.yml up --build

docker-prod:
	@echo "🐳 Starting Docker production environment..."
	docker-compose up --build

docker-build:
	@echo "🔨 Building Docker images..."
	docker-compose build

docker-down:
	@echo "🛑 Stopping Docker containers..."
	docker-compose -f docker-compose.dev.yml down
	docker-compose down

# Testing
test: test-frontend test-backend
	@echo "✅ All tests complete"

test-frontend:
	@echo "🧪 Running frontend tests..."
	cd frontend && npm run test

test-backend:
	@echo "🧪 Running backend tests..."
	cd api && pytest -v

# Code Quality
lint:
	@echo "🔍 Running linters..."
	cd frontend && npm run lint
	cd api && ruff check .

format:
	@echo "✨ Formatting code..."
	cd frontend && npm run format
	cd api && ruff format .

# Build
build: build-frontend
	@echo "✅ Production build complete"

build-frontend:
	@echo "🔨 Building frontend for production..."
	cd frontend && npm run build

# Cleanup
clean:
	@echo "🧹 Cleaning build artifacts..."
	rm -rf frontend/.svelte-kit
	rm -rf frontend/build
	rm -rf frontend/node_modules/.vite
	rm -rf api/__pycache__
	rm -rf api/.pytest_cache
	@echo "✅ Clean complete"

# Raspberry Pi specific
pi-deploy:
	@echo "🥧 Deploying to Raspberry Pi..."
	@echo "Building production images..."
	docker-compose build
	@echo "Deployment ready. Transfer docker-compose.yml and images to Pi."

# Quick start for new developers
quickstart:
	@echo "🎮 Frontier Arcade Portal - Quick Start"
	@echo ""
	@$(MAKE) install
	@echo ""
	@echo "✅ Setup complete! Run 'make dev' to start development"
