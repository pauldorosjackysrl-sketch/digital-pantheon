#!/bin/bash

# Build Verification Script for Pantheon Mobile
# This script runs type check, lint, and build to ensure code quality
# before deployment. Any failure will stop the script and return error code.

set -e  # Exit immediately if any command fails

echo "🔨 Starting build verification for Pantheon Mobile..."
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Type Check
echo "📋 Step 1/3: Running TypeScript type check..."
if npm run type-check; then
    echo -e "${GREEN}✓ Type check passed${NC}"
else
    echo -e "${RED}✗ Type check failed${NC}"
    echo "Please fix type errors before proceeding."
    exit 1
fi
echo ""

# Step 2: Lint
echo "🔍 Step 2/3: Running ESLint..."
if npm run lint; then
    echo -e "${GREEN}✓ Linting passed${NC}"
else
    echo -e "${RED}✗ Linting failed${NC}"
    echo "Please fix linting errors before proceeding."
    exit 1
fi
echo ""

# Step 3: Build
echo "🏗️  Step 3/3: Running Next.js build..."
if npm run build; then
    echo -e "${GREEN}✓ Build successful${NC}"
else
    echo -e "${RED}✗ Build failed${NC}"
    echo "Please fix build errors before proceeding."
    exit 1
fi
echo ""

# Success message
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  ✅ All verification checks passed!${NC}"
echo -e "${GREEN}     Ready for deployment.${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo "You can now safely:"
echo "  • Push to main: git push origin main"
echo "  • Deploy to Vercel: vercel --prod"
echo "  • Run: npm run deploy"
echo ""

exit 0
