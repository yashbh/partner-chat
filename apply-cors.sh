#!/bin/bash

# Script to apply CORS configuration to Firebase Storage
# This script helps set up CORS for localhost:3002 and other common ports

echo "🔧 Setting up CORS for Firebase Storage..."
echo ""

# Check if gsutil is available
if command -v gsutil &> /dev/null; then
    echo "✅ gsutil found"

    # Check if authenticated
    if gcloud auth list --filter=status:ACTIVE --format="value(account)" | grep -q .; then
        echo "✅ Already authenticated with Google Cloud"
    else
        echo "🔐 Authenticating with Google Cloud..."
        gcloud auth login
    fi

    # Set project
    echo "📦 Setting project to partner-chat-a1af6..."
    gcloud config set project partner-chat-a1af6

    # Apply CORS
    echo "🚀 Applying CORS configuration..."
    BUCKET_NAME="partner-chat-a1af6.firebasestorage.app"

    if gsutil cors set cors.json gs://$BUCKET_NAME; then
        echo ""
        echo "✅ CORS configuration applied successfully!"
        echo ""
        echo "Verifying CORS configuration:"
        gsutil cors get gs://$BUCKET_NAME
        echo ""
        echo "✨ Done! Wait 1-2 minutes, then try uploading an image again."
    else
        echo ""
        echo "❌ Failed to apply CORS. Trying alternative bucket name..."
        BUCKET_NAME="partner-chat-a1af6.appspot.com"
        if gsutil cors set cors.json gs://$BUCKET_NAME; then
            echo ""
            echo "✅ CORS configuration applied successfully!"
            echo ""
            echo "Verifying CORS configuration:"
            gsutil cors get gs://$BUCKET_NAME
        else
            echo ""
            echo "❌ Could not apply CORS automatically."
            echo ""
            echo "Please use the Google Cloud Console method:"
            echo "1. Go to https://console.cloud.google.com/storage/browser"
            echo "2. Select project: partner-chat-a1af6"
            echo "3. Click on your bucket"
            echo "4. Go to Configuration tab"
            echo "5. Edit CORS configuration"
            echo "6. Paste contents of cors.json"
        fi
    fi
else
    echo "❌ gsutil not found"
    echo ""
    echo "📋 To install Google Cloud SDK:"
    echo "   brew install google-cloud-sdk"
    echo ""
    echo "   Or download from: https://cloud.google.com/sdk/docs/install"
    echo ""
    echo "📋 Alternative: Use Google Cloud Console (Browser)"
    echo ""
    echo "1. Go to: https://console.cloud.google.com/storage/browser"
    echo "2. Select project: partner-chat-a1af6"
    echo "3. Click on bucket: partner-chat-a1af6.firebasestorage.app"
    echo "4. Go to 'Configuration' tab"
    echo "5. Scroll to 'CORS configuration'"
    echo "6. Click 'Edit CORS configuration'"
    echo "7. Paste this JSON:"
    echo ""
    cat cors.json
    echo ""
    echo "8. Click 'Save'"
    echo ""
    echo "✨ Then wait 1-2 minutes and try uploading again!"
fi
