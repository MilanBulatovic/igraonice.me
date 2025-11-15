#!/bin/bash

echo "🚀 Vercel Deployment Setup"
echo "=========================="
echo ""

# Check if Vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "📦 Installing Vercel CLI..."
    npm install -g vercel
fi

echo "✅ Vercel CLI is ready"
echo ""

# Check if logged in
echo "🔐 Checking Vercel login status..."
if vercel whoami &> /dev/null; then
    echo "✅ Already logged in to Vercel"
    USER=$(vercel whoami)
    echo "   Logged in as: $USER"
else
    echo "⚠️  Not logged in. Please run: vercel login"
    echo "   This will open a browser for authentication"
    read -p "   Do you want to login now? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        vercel login
    else
        echo "   Please run 'vercel login' manually before deploying"
        exit 1
    fi
fi

echo ""
echo "📋 Next steps:"
echo "   1. Make sure you have environment variables ready:"
echo "      - DATABASE_URL"
echo "      - AUTH_SECRET"
echo "      - AUTH_URL"
echo "      - CLOUDINARY_CLOUD_NAME"
echo "      - CLOUDINARY_API_KEY"
echo "      - CLOUDINARY_API_SECRET"
echo "      - NODE_ENV=production"
echo ""
echo "   2. Run deployment:"
echo "      vercel"
echo ""
echo "   3. After first deploy, add environment variables in Vercel dashboard:"
echo "      https://vercel.com/dashboard"
echo ""
echo "   4. Production deploy:"
echo "      vercel --prod"
echo ""

read -p "Ready to deploy? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo ""
    echo "🚀 Starting deployment..."
    vercel
else
    echo "Deployment cancelled. Run 'vercel' when ready."
fi

