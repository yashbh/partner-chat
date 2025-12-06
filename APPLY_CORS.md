# Apply CORS Configuration - Manual Steps

## Step 1: Add Google Cloud SDK to PATH

Add this to your `~/.zshrc` or `~/.bash_profile`:

```bash
export PATH="/opt/homebrew/share/google-cloud-sdk/bin:$PATH"
```

Then reload your shell:

```bash
source ~/.zshrc  # or source ~/.bash_profile
```

## Step 2: Authenticate with Google Cloud

Run this command and follow the browser prompts:

```bash
gcloud auth login
```

This will open a browser window. Sign in with the Google account that has access to your Firebase project.

## Step 3: Set Your Project

```bash
gcloud config set project partner-chat-a1af6
```

## Step 4: Find Your Storage Bucket Name

The bucket name might be different. Check in Firebase Console:

1. Go to **Firebase Console** → **Storage**
2. Look at the bucket URL - it will show the actual bucket name
3. Common formats:
    - `partner-chat-a1af6.appspot.com`
    - `partner-chat-a1af6.firebasestorage.app`
    - `gs://partner-chat-a1af6`

## Step 5: Apply CORS Configuration

Once you know the correct bucket name, run:

```bash
gsutil cors set cors.json gs://YOUR_BUCKET_NAME
```

Replace `YOUR_BUCKET_NAME` with the actual bucket name from Step 4.

## Step 6: Verify CORS is Applied

```bash
gsutil cors get gs://YOUR_BUCKET_NAME
```

You should see the CORS configuration you set.

## Alternative: Use Firebase Console

If you can't get gsutil working, you can also set CORS via the Firebase Console:

1. Go to **Firebase Console** → **Storage** → **Rules**
2. Unfortunately, CORS can't be set via the Console UI
3. You'll need to use gsutil or the REST API

## Quick Test

After applying CORS, wait 1-2 minutes, then try uploading an image again in your app.
