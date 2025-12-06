# Quick Deploy Guide

## ✅ Step 1: Git is Already Initialized!

Your repository is initialized and the initial commit is created.

## 📤 Step 2: Push to GitHub

### Create GitHub Repository

1. Go to https://github.com/new
2. Repository name: `partner-chat` (or your choice)
3. **Important**: Don't check "Initialize with README" (we already have files)
4. Click "Create repository"

### Connect and Push

```bash
# Replace YOUR_USERNAME with your GitHub username
git remote add origin https://github.com/YOUR_USERNAME/partner-chat.git
git branch -M main
git push -u origin main
```

**Example:**

```bash
git remote add origin https://github.com/johndoe/partner-chat.git
git branch -M main
git push -u origin main
```

## 🚀 Step 3: Deploy to Vercel

### Method 1: Via Vercel Dashboard (Easiest)

1. **Sign in to Vercel**

    - Go to https://vercel.com
    - Click "Sign Up" or "Log In"
    - Sign in with GitHub (recommended)

2. **Import Project**

    - Click "Add New..." → "Project"
    - Find and select your `partner-chat` repository
    - Click "Import"

3. **Configure Build Settings**

    - **Framework Preset**: Vite (should auto-detect)
    - **Root Directory**: `./` (leave as default)
    - **Build Command**: `npm run build` (should be auto-filled)
    - **Output Directory**: `dist` (should be auto-filled)
    - **Install Command**: `npm install` (should be auto-filled)

4. **Environment Variables (Optional)**
   Your app has fallback values, but you can add these for security:

    Click "Environment Variables" and add:

    ```
    VITE_FIREBASE_API_KEY=AIzaSyBJzjBzmPHJxvFBatSmjMlDfd1JtR3XHpE
    VITE_FIREBASE_AUTH_DOMAIN=partner-chat-a1af6.firebaseapp.com
    VITE_FIREBASE_PROJECT_ID=partner-chat-a1af6
    VITE_FIREBASE_STORAGE_BUCKET=partner-chat-a1af6.firebasestorage.app
    VITE_FIREBASE_MESSAGING_SENDER_ID=106656793406
    VITE_FIREBASE_APP_ID=1:106656793406:web:4de71d88a0803cfc05a26f
    VITE_FIREBASE_MEASUREMENT_ID=G-XYXYCGGLVV
    VITE_FIREBASE_DATABASE_URL=https://partner-chat-a1af6-default-rtdb.asia-southeast1.firebasedatabase.app/
    ```

5. **Deploy**
    - Click "Deploy"
    - Wait 1-2 minutes for build to complete
    - Your app will be live! 🎉

### Method 2: Via Vercel CLI

```bash
# Install Vercel CLI globally
npm i -g vercel

# Login to Vercel
vercel login

# Deploy (from project root)
vercel

# Follow prompts:
# - Set up and deploy? Yes
# - Which scope? (select your account)
# - Link to existing project? No
# - Project name? partner-chat
# - Directory? ./
# - Override settings? No
```

## 🔧 Step 4: Update Firebase CORS for Production

After deployment, add your Vercel domain to Firebase Storage CORS:

1. **Get your Vercel URL**

    - After deployment, Vercel will show: `https://partner-chat-xxxxx.vercel.app`
    - Copy this URL

2. **Update CORS in Google Cloud Console**

    - Go to: https://console.cloud.google.com/storage/browser
    - Select project: `partner-chat-a1af6`
    - Click bucket: `partner-chat-a1af6.firebasestorage.app`
    - Go to **Configuration** tab
    - Scroll to **CORS configuration**
    - Click **Edit CORS configuration**
    - Add your Vercel domain to the `origin` array:

    ```json
    [
        {
            "origin": [
                "http://localhost:3000",
                "http://localhost:3002",
                "http://localhost:5173",
                "https://your-project.vercel.app",
                "https://*.vercel.app"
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

    Replace `your-project.vercel.app` with your actual Vercel URL.

3. **Save and wait**
    - Click **Save**
    - Wait 1-2 minutes for changes to propagate

## ✅ Step 5: Test Your Deployment

1. Visit your Vercel URL
2. Try signing up/signing in
3. Test image uploads (profile picture)
4. Test chat functionality

## 🔄 Future Updates

After making changes:

```bash
# Make your changes
git add .
git commit -m "Your commit message"
git push
```

Vercel will automatically deploy your changes! 🚀

## 📝 Troubleshooting

### Build Fails

-   Check Vercel build logs
-   Ensure `npm run build` works locally first
-   Verify all dependencies are in `package.json`

### CORS Errors

-   Make sure you added Vercel domain to Firebase Storage CORS
-   Wait 1-2 minutes after updating CORS
-   Check browser console for specific error messages

### Firebase Not Working

-   Verify environment variables are set in Vercel
-   Check Firebase Console for errors
-   Ensure Firestore rules are deployed (see `FIRESTORE_RULES.md`)

## 🎉 You're Done!

Your app should now be live on Vercel! Share the URL with your partner to test it out.
