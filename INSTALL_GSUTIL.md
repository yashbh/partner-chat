# Install gsutil to Fix CORS

## Quick Install (Mac with Homebrew)

```bash
# Install Google Cloud SDK (includes gsutil)
brew install --cask google-cloud-sdk

# After installation, initialize it
gcloud init

# Or just authenticate
gcloud auth login
gcloud config set project partner-chat-a1af6
```

## Alternative: Manual Installation

1. **Download Google Cloud SDK**:

    - Go to: https://cloud.google.com/sdk/docs/install
    - Download the installer for macOS
    - Run the installer

2. **After installation, run**:
    ```bash
    gcloud init
    gcloud auth login
    gcloud config set project partner-chat-a1af6
    ```

## Once gsutil is installed:

```bash
# Apply CORS configuration
gsutil cors set cors.json gs://partner-chat-a1af6.firebasestorage.app

# Verify it worked
gsutil cors get gs://partner-chat-a1af6.firebasestorage.app
```

## Alternative: Use Firebase Console (No Installation Needed)

Unfortunately, Firebase Console doesn't have a direct CORS UI, but you can use the **Firebase CLI** instead:

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Then use gsutil (it comes with Firebase CLI)
gsutil cors set cors.json gs://partner-chat-a1af6.firebasestorage.app
```

## Quick Test

After installing, verify gsutil works:

```bash
gsutil --version
```

If you see a version number, you're good to go!
