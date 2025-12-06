# Set CORS for Firebase Storage

Your app is running on `http://localhost:3002` and needs CORS access to upload images to Firebase Storage.

## Quick Fix (Using gsutil)

### Step 1: Install Google Cloud SDK (if not already installed)

**On macOS:**

```bash
brew install google-cloud-sdk
```

**Or download from:** https://cloud.google.com/sdk/docs/install

### Step 2: Authenticate

```bash
gcloud auth login
```

This will open a browser - sign in with your Google account that has access to the Firebase project.

### Step 3: Set Your Project

```bash
gcloud config set project partner-chat-a1af6
```

### Step 4: Apply CORS Configuration

From your project root directory, run:

```bash
gsutil cors set cors.json gs://partner-chat-a1af6.firebasestorage.app
```

**Note:** If the bucket name is different, check in Firebase Console → Storage. The bucket name might be:

-   `partner-chat-a1af6.appspot.com`
-   `gs://partner-chat-a1af6`

### Step 5: Verify CORS is Applied

```bash
gsutil cors get gs://partner-chat-a1af6.firebasestorage.app
```

You should see the CORS configuration including `http://localhost:3002`.

## Alternative: Using Google Cloud Console (Browser)

If you can't use gsutil, you can set CORS via the Google Cloud Console:

1. Go to **Google Cloud Console**: https://console.cloud.google.com
2. Select project: **partner-chat-a1af6**
3. Navigate to **Cloud Storage** → **Buckets**
4. Click on your bucket: **partner-chat-a1af6.firebasestorage.app**
5. Go to **Configuration** tab
6. Scroll to **CORS configuration**
7. Click **Edit CORS configuration**
8. Paste the contents of `cors.json`:
    ```json
    [
        {
            "origin": [
                "http://localhost:3000",
                "http://localhost:3002",
                "http://localhost:5173",
                "http://localhost:4173",
                "http://localhost:8080",
                "http://127.0.0.1:5173",
                "http://127.0.0.1:3000",
                "http://127.0.0.1:3002",
                "http://127.0.0.1:4173"
            ],
            "method": ["GET", "POST", "PUT", "DELETE", "HEAD", "OPTIONS"],
            "maxAgeSeconds": 3600,
            "responseHeader": [
                "Content-Type",
                "Authorization",
                "Content-Length",
                "x-goog-resumable",
                "x-goog-upload-command",
                "x-goog-upload-header-content-length",
                "x-goog-upload-header-content-type",
                "x-goog-upload-protocol",
                "x-goog-upload-url"
            ]
        }
    ]
    ```
9. Click **Save**

## Test

After applying CORS:

1. Wait 1-2 minutes for changes to propagate
2. Try uploading an image in your app again
3. The CORS error should be resolved

## Troubleshooting

### If gsutil command not found:

```bash
# Add to ~/.zshrc or ~/.bash_profile
export PATH="/opt/homebrew/share/google-cloud-sdk/bin:$PATH"

# Then reload
source ~/.zshrc
```

### If you get permission errors:

Make sure you're authenticated and have the correct project selected:

```bash
gcloud auth login
gcloud config set project partner-chat-a1af6
```

### If bucket name is different:

Check the exact bucket name in Firebase Console → Storage → Files tab. The URL will show the bucket name.
