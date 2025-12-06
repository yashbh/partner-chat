# Check and Fix CORS - Step by Step

## Issue: CORS Error Still Appearing

The bucket name might be different, or CORS might not be applied. Let's check:

## Step 1: Find Your Actual Storage Bucket Name

1. Go to **Firebase Console** → **Storage**
2. Look at the URL or the bucket name shown
3. Common formats:
    - `partner-chat-a1af6.appspot.com`
    - `partner-chat-a1af6.firebasestorage.app`
    - Just `partner-chat-a1af6`

## Step 2: Check What Port Your Dev Server Uses

Vite typically runs on port **5173** by default. Check your terminal when you run `npm run dev` - it will show something like:

```
Local:   http://localhost:5173/
```

## Step 3: Update CORS Configuration

Make sure `cors.json` includes the exact origin you're using. If you're on `localhost:5173`, it should be there.

## Step 4: Apply CORS with Correct Bucket Name

Once you know the bucket name, run:

```bash
export PATH="/opt/homebrew/share/google-cloud-sdk/bin:$PATH"
gsutil cors set cors.json gs://YOUR_ACTUAL_BUCKET_NAME
```

## Step 5: Verify CORS is Applied

```bash
gsutil cors get gs://YOUR_ACTUAL_BUCKET_NAME
```

You should see the CORS configuration.

## Alternative: Use Firebase Console to Find Bucket

1. Firebase Console → Storage
2. Click on "Files" tab
3. Look at the URL - it will show the bucket name
4. Or check the Storage settings page

## If Still Not Working

The issue might be:

1. **Wrong bucket name** - Double check in Firebase Console
2. **CORS not propagated** - Wait 2-3 minutes after applying
3. **Wrong origin** - Make sure the origin in cors.json matches exactly (including port)
4. **Browser cache** - Try hard refresh (Cmd+Shift+R) or incognito mode
