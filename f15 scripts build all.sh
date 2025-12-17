#!/bin/bash

echo "🔨 Building Ultimate AI Companion..."

# Build TypeScript packages
echo "📦 Building TypeScript packages..."
pnpm -r build

# Build Flutter app
echo "📱 Building Flutter app..."
cd apps/mobile
flutter build apk --release
cd ../..

# Build desktop apps
echo "💻 Building desktop apps..."
cd apps/desktop
npm run build
cd ../..

# Build web app
echo "🌐 Building web app..."
cd apps/web
npm run build
cd ../..

echo "✅ Build complete!"