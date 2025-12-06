# Deployment Guide

This guide will help you push your code to Git and deploy to Vercel.

## Prerequisites

- Git installed
- GitHub account (or GitLab/Bitbucket)
- Vercel account (sign up at https://vercel.com)

## Step 1: Initialize Git Repository

If you haven't already initialized git:

```bash
git init
```

## Step 2: Add All Files

```bash
git add .
```

## Step 3: Create Initial Commit

```bash
git commit -m "Initial commit: Partner Chat App"
```

## Step 4: Create GitHub Repository

1. Go to https://github.com/new
2. Create a new repository (e.g., `partner-chat`)
3. **Don't** initialize with README, .gitignore, or license (we already have these)
4. Copy the repository URL

## Step 5: Add Remote and Push

```bash
# Replace YOUR_USERNAME and REPO_NAME with your actual values
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
git branch -M main
git push -u origin main
```

## Step 6: Deploy to Vercel

### Option A: Via Vercel Dashboard (Recommended)

1. **Sign in to Vercel**
   - Go to https://vercel.com
   - Sign in with GitHub (recommended for easy integration)

2. **Import Project**
   - Click "Add New..." → "Project"
   - Import your GitHub repository
   - Select the repository you just pushed

3. **Configure Project**
   - **Framework Preset**: Vite
   - **Root Directory**: `./` (default)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

4. **Add Environment Variables**
   Click "Environment Variables" and add these (optional - your app has fallbacks):
   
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

   **Note**: Since your `firebase.ts` has fallback values, these are optional but recommended for security.

5. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Your app will be live at `https://your-project.vercel.app`

### Option B: Via Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Follow the prompts:
# - Set up and deploy? Yes
# - Which scope? (select your account)
# - Link to existing project? No
# - Project name? partner-chat (or your choice)
# - Directory? ./
# - Override settings? No
```

## Step 7: Update Firebase CORS for Production

After deployment, you need to add your Vercel domain to Firebase Storage CORS:

1. **Get your Vercel domain**
   - It will be something like: `https://partner-chat.vercel.app`
   - Or your custom domain if you set one up

2. **Update CORS configuration**
   - Go to Google Cloud Console: https://console.cloud.google.com/storage/browser
   - Select project: `partner-chat-a1af6`
   - Click on bucket: `partner-chat-a1af6.firebasestorage.app`
   - Go to **Configuration** → **CORS configuration**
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

   **Note**: Using `https://*.vercel.app` will allow all Vercel preview deployments.

## Step 8: Continuous Deployment

Once connected to GitHub, Vercel will automatically:
- Deploy on every push to `main` branch
- Create preview deployments for pull requests
- Update production on merge

## Troubleshooting

### Build Fails

- Check that all dependencies are in `package.json`
- Ensure `npm run build` works locally first
- Check Vercel build logs for errors

### CORS Errors in Production

- Make sure you added your Vercel domain to Firebase Storage CORS
- Wait 1-2 minutes after updating CORS for changes to propagate

### Environment Variables Not Working

- Make sure variable names start with `VITE_` for Vite
- Redeploy after adding new environment variables
- Check that variables are set for "Production", "Preview", and "Development"

### Firebase Not Working

- Verify Firebase config values are correct
- Check Firebase Console for any errors
- Ensure Firestore rules are deployed
- Check that Storage rules allow your operations

## Next Steps

- Set up a custom domain in Vercel
- Configure Firebase Hosting (optional, if you want to use Firebase Hosting instead)
- Set up monitoring and analytics
- Configure PWA settings for better mobile experience

## Useful Commands

```bash
# Check git status
git status

# Add changes
git add .

# Commit changes
git commit -m "Your commit message"

# Push to GitHub
git push

# View Vercel deployments
vercel ls

# View logs
vercel logs
```

