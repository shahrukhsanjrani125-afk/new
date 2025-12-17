#!/bin/bash

echo "🚀 Setting up Ultimate AI Companion..."

# Check prerequisites
echo "🔍 Checking prerequisites..."
command -v node >/dev/null 2>&1 || { echo "Node.js required"; exit 1; }
command -v python3 >/dev/null 2>&1 || { echo "Python 3 required"; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "Docker required"; exit 1; }

# Install dependencies
echo "📦 Installing dependencies..."
npm install -g pnpm
pnpm install

# Setup environment
echo "⚙️ Setting up environment..."
cp .env.example .env
echo "Please edit .env with your API keys"

# Start services with Docker
echo "🐳 Starting services..."
docker-compose up -d

# Build packages
echo "🔨 Building packages..."
pnpm -r build

echo "✅ Setup complete!"
echo ""
echo "🌐 Web UI: http://localhost:3000"
echo "📱 Mobile: flutter run (in apps/mobile)"
echo "💻 Desktop: npm run dev (in apps/desktop)"
echo ""
echo "🎯 Test with: curl http://localhost:8000/health"