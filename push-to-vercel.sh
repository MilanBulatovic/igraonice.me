#!/bin/bash

# Script to push changes and trigger Vercel deployment

echo "🚀 Pushing changes to GitHub to trigger Vercel deployment..."
echo ""

# Check if we have commits to push
if git log origin/main..HEAD --oneline | grep -q .; then
    echo "📦 Commits ready to push:"
    git log origin/main..HEAD --oneline
    echo ""
    
    # Try HTTPS push first
    if git push origin main 2>&1; then
        echo "✅ Successfully pushed to GitHub!"
        echo "🔗 Vercel will automatically deploy your changes"
        echo "📊 Check deployment status at: https://vercel.com/dashboard"
    else
        echo "❌ HTTPS push failed. Trying SSH..."
        
        # Check if SSH remote exists
        if git remote get-url origin | grep -q "@github.com"; then
            git push origin main
        else
            echo ""
            echo "⚠️  Git authentication required. Please run one of:"
            echo ""
            echo "Option 1: Push manually"
            echo "   git push origin main"
            echo ""
            echo "Option 2: Switch to SSH (recommended)"
            echo "   git remote set-url origin git@github.com:MilanBulatovic/Igraonice.me.git"
            echo "   git push origin main"
            echo ""
            echo "Option 3: Use GitHub CLI"
            echo "   gh repo sync"
        fi
    fi
else
    echo "✅ No commits to push - everything is up to date!"
fi

