#!/bin/bash

# Script to initialize Git and prepare for deployment

echo "🚀 Setting up Git repository for Partner Chat..."
echo ""

# Check if git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install Git first:"
    echo "   macOS: brew install git"
    echo "   Or download from: https://git-scm.com/downloads"
    exit 1
fi

# Check if already a git repo
if [ -d ".git" ]; then
    echo "✅ Git repository already initialized"
    echo ""
    echo "Current status:"
    git status --short
    echo ""
    read -p "Do you want to continue with adding files? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 0
    fi
else
    echo "📦 Initializing Git repository..."
    git init
    echo "✅ Git repository initialized"
fi

echo ""
echo "📝 Adding all files..."
git add .

echo ""
echo "📋 Files to be committed:"
git status --short

echo ""
read -p "Enter commit message (or press Enter for default): " commit_msg
if [ -z "$commit_msg" ]; then
    commit_msg="Initial commit: Partner Chat App"
fi

echo ""
echo "💾 Creating commit..."
git commit -m "$commit_msg"

echo ""
echo "✅ Commit created successfully!"
echo ""
echo "📤 Next steps:"
echo ""
echo "1. Create a repository on GitHub:"
echo "   - Go to https://github.com/new"
echo "   - Create a new repository (don't initialize with README)"
echo "   - Copy the repository URL"
echo ""
echo "2. Add remote and push:"
echo "   git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "3. Deploy to Vercel:"
echo "   - Go to https://vercel.com"
echo "   - Import your GitHub repository"
echo "   - Follow the setup wizard"
echo ""
echo "📖 For detailed instructions, see DEPLOYMENT.md"
echo ""

