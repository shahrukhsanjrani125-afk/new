#!/bin/bash

echo "🚀 Deploying Ultimate AI Companion..."

# 1. Build everything
./scripts/build-all.sh

# 2. Deploy to cloud (example: Vercel)
echo "☁️ Deploying to Vercel..."
vercel --prod

# 3. Deploy mobile to stores
echo "📱 Deploying to app stores..."
cd apps/mobile
fastlane android deploy
fastlane ios deploy
cd ../..

# 4. Deploy desktop apps
echo "💻 Deploying desktop apps..."
cd apps/desktop
npm run deploy
cd ../..

echo "✅ Deployment complete!"