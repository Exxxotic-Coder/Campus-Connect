# Campus Connect - Quick Setup Guide

## 🚀 Quick Start (5 Minutes)

### Step 1: Install Dependencies
```bash
cd campus-connect
npm install
```

### Step 2: Create Firebase Project

1. Go to https://console.firebase.google.com/
2. Click "Add project"
3. Enter project name: "campus-connect"
4. Disable Google Analytics (optional)
5. Click "Create project"

### Step 3: Enable Firebase Services

#### Authentication
1. In Firebase Console, click "Authentication"
2. Click "Get started"
3. Click "Sign-in method" tab
4. Enable "Email/Password"
5. Click "Save"

#### Firestore Database
1. Click "Firestore Database" in sidebar
2. Click "Create database"
3. Select "Start in production mode"
4. Choose your region (closest to you)
5. Click "Enable"

#### Storage
1. Click "Storage" in sidebar
2. Click "Get started"
3. Click "Next" (keep default rules)
4. Choose same region as Firestore
5. Click "Done"

### Step 4: Get Firebase Config

1. Click the gear icon ⚙️ next to "Project Overview"
2. Click "Project settings"
3. Scroll down to "Your apps"
4. Click the web icon `</>`
5. Enter app nickname: "campus-connect-web"
6. Click "Register app"
7. **COPY** the firebaseConfig object

### Step 5: Update Firebase Config

Open `/src/services/firebase.js` and replace the config:

```javascript
const firebaseConfig = {
  apiKey: "PASTE_YOUR_API_KEY_HERE",
  authDomain: "PASTE_YOUR_AUTH_DOMAIN_HERE",
  projectId: "PASTE_YOUR_PROJECT_ID_HERE",
  storageBucket: "PASTE_YOUR_STORAGE_BUCKET_HERE",
  messagingSenderId: "PASTE_YOUR_SENDER_ID_HERE",
  appId: "PASTE_YOUR_APP_ID_HERE"
};
```

### Step 6: Set Up Firestore Rules

1. In Firebase Console, go to "Firestore Database"
2. Click "Rules" tab
3. **Delete all existing rules**
4. Copy and paste the rules from `README.md` (Firestore Rules section)
5. Click "Publish"

### Step 7: Set Up Storage Rules

1. In Firebase Console, go to "Storage"
2. Click "Rules" tab
3. **Delete all existing rules**
4. Copy and paste the rules from `README.md` (Storage Rules section)
5. Click "Publish"

### Step 8: Run the App

```bash
npm run dev
```

Open http://localhost:3000 in your browser! 🎉

## 📱 First Use

### Create Admin Account (First Time)

1. Click "Sign up"
2. Fill in details
3. Select "Admin" role
4. Enter designation (e.g., "Professor")
5. Click "Create Account"
6. You'll see "Approval Pending" screen

### Approve First Admin (Manual)

Since this is the first admin, you need to manually approve:

1. Go to Firebase Console
2. Click "Firestore Database"
3. Click on `users` collection
4. Find your newly created user
5. Click on the document
6. Find `isAdminApproved` field
7. Change value from `false` to `true`
8. Click "Update"
9. Refresh the Campus Connect app
10. You should now see the Admin Dashboard!

### Create Student Account

1. Click "Sign up"
2. Fill in details
3. Select "Student" role
4. Click "Create Account"
5. You're immediately logged in!

## 🧪 Testing Features

### Test SOS System (Student)

1. Login as student
2. Go to Feed
3. Click "SOS Emergency" button
4. Allow location permission
5. Confirm the alert

### View SOS Alert (Admin)

1. Login as admin (approved)
2. Go to "SOS Alerts" from sidebar
3. You'll see the active alert with location
4. Click "Mark as Resolved"

### Test Chat

1. You need at least 2 users
2. Login as User 1
3. Go to Chat
4. You'll see other users (if any exist)
5. Click on a user to start chatting

### Test Posts

1. Login as student
2. Go to Feed
3. Click "Create New Post"
4. Choose category (Travel/Resource)
5. Add content
6. (Optional) Add image
7. (Optional) Add UPI ID for payments
8. Click "Create Post"

## 🔧 Common Issues & Fixes

### "Permission denied" errors

**Problem**: Firestore rules not set correctly

**Fix**:
1. Go to Firestore Rules
2. Copy rules from README.md exactly
3. Click "Publish"
4. Wait 1 minute
5. Refresh app

### Geolocation not working

**Problem**: Browser needs HTTPS for geolocation

**Fix**:
- In development, use `localhost` (it's allowed)
- For production, deploy with HTTPS
- Check browser permissions (allow location access)

### Images not uploading

**Problem**: Storage rules not set correctly

**Fix**:
1. Go to Storage Rules
2. Copy rules from README.md exactly
3. Click "Publish"

### Admin stuck on "Pending Approval"

**Problem**: Admin not approved in database

**Fix**:
1. Go to Firestore Database
2. Find user in `users` collection
3. Set `isAdminApproved: true`
4. Refresh app

## 📊 Firebase Quotas (Free Tier)

You get for FREE:
- ✅ 50,000 reads/day (Firestore)
- ✅ 20,000 writes/day (Firestore)
- ✅ 5GB storage
- ✅ 1GB/day download
- ✅ 10GB/month hosting transfer

Perfect for testing and small campus deployments!

## 🎨 Customization

### Change Primary Color

Edit `/tailwind.config.js`:

```javascript
colors: {
  primary: '#2563eb',  // Change this to your color
  emergency: '#dc2626',
}
```

### Change App Name

1. Edit `/index.html` - Update `<title>`
2. Edit `/src/components/Sidebar.jsx` - Update logo text
3. Edit `/README.md` - Update project name

## 🚀 Deploy to Production

### Option 1: Netlify (Easiest)

1. Push code to GitHub
2. Go to netlify.com
3. Click "Import from Git"
4. Select your repository
5. Build command: `npm run build`
6. Publish directory: `dist`
7. Click "Deploy"

### Option 2: Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
# Select 'dist' as public directory
# Configure as single-page app: Yes
npm run build
firebase deploy
```

### Option 3: Vercel

```bash
npm install -g vercel
vercel login
vercel
```

## 📞 Need Help?

1. Check README.md for detailed docs
2. Check Firebase Console for errors
3. Open browser DevTools Console (F12)
4. Check Network tab for failed requests

## ✅ Setup Checklist

- [ ] Installed dependencies (`npm install`)
- [ ] Created Firebase project
- [ ] Enabled Authentication (Email/Password)
- [ ] Created Firestore Database
- [ ] Created Storage bucket
- [ ] Updated firebase.js with config
- [ ] Set Firestore rules
- [ ] Set Storage rules
- [ ] Ran app (`npm run dev`)
- [ ] Created first admin account
- [ ] Manually approved first admin
- [ ] Tested login/signup
- [ ] Tested SOS system
- [ ] Tested post creation
- [ ] Tested chat

## 🎉 You're Done!

Your Campus Connect platform is now ready to use!

Next steps:
1. Create more test accounts
2. Invite your friends
3. Test all features
4. Customize the design
5. Deploy to production

Happy connecting! 🚀
