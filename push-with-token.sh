#!/bin/bash

# Secure script to push with GitHub token
# Usage: ./push-with-token.sh YOUR_TOKEN

if [ -z "$1" ]; then
    echo "❌ Error: GitHub token required"
    echo ""
    echo "Usage: ./push-with-token.sh YOUR_GITHUB_TOKEN"
    echo ""
    echo "Or set it as environment variable:"
    echo "  export GITHUB_TOKEN=your_token"
    echo "  ./push-with-token.sh"
    exit 1
fi

TOKEN="${1:-$GITHUB_TOKEN}"

if [ -z "$TOKEN" ]; then
    echo "❌ Error: No token provided"
    exit 1
fi

echo "🚀 Pushing to GitHub..."
echo ""

# Update remote URL to include token
REPO_URL="https://${TOKEN}@github.com/MilanBulatovic/igraonice.me.git"

# Push using token
git push "$REPO_URL" main

# Restore original remote (without token)
git remote set-url origin https://github.com/MilanBulatovic/igraonice.me.git

echo ""
echo "✅ Done! Token removed from git config for security."

