# Campus Connect 🎓

Hey! Welcome to **Campus Connect**. I built this platform because coordinating campus life—whether it's sharing travel plans, finding resources, or dealing with emergencies—can be pretty chaotic. This is a full-stack, role-based web app designed to keep students connected and safe.

## What it does

The app basically serves two roles on campus:

**For Students:**
- A feed to browse and post about travel plans or resources. 
- You can add images and even drop in a UPI link directly if you're splitting cab fares or selling old textbooks.
- A real-time chat system to talk to peers.
- An **SOS Emergency Button**. This is the core safety feature. One tap, and it grabs your location and alerts the campus admins instantly.

**For Admins:**
- A real-time SOS dashboard. If a student hits the SOS button, it pulses on the admin dashboard with their exact location on a map.
- Incident tracking to mark alerts as resolved.
- Direct chat access to communicate with students in need.
- A secure approval system (new admins need to be checked and approved before they get dashboard access).

## Tech Stack 🛠

I wanted something fast and real-time out of the box, so I went with:
- **Frontend**: React 18 & Vite
- **Styling**: Tailwind CSS, plus Lucide React for some clean icons
- **Backend**: Firebase (Authentication, Firestore for the real-time database, and Cloud Storage for images)
- **Routing**: React Router DOM

## Running it locally 💻

If you want to spin this up yourself, here's how:

### 1. Install dependencies
```bash
# Clone the repo and jump in
cd campus-connect
npm install
```

### 2. Firebase Setup
You'll need your own Firebase project.
1. Go to the [Firebase Console](https://console.firebase.google.com/) and create a project.
2. Enable **Authentication** (Email/Password).
3. Create a **Firestore Database** (start in production mode).
4. Create a **Storage bucket**.
5. Grab your config details from the Project Settings.

### 3. Environment Variables
Create a `.env` file in the root directory and dump in your config:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Firestore & Storage Rules
To keep things secure, I wrote some custom rules. Paste these into your Firebase console.

**Firestore:**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticated() { return request.auth != null; }
    function isApprovedAdmin() {
      return isAuthenticated() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin' &&
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.isAdminApproved == true;
    }
    
    match /users/{userId} {
      allow read: if isAuthenticated();
      allow create, update: if isAuthenticated() && request.auth.uid == userId;
    }
    match /posts/{postId} {
      allow read, create: if isAuthenticated();
      allow update, delete: if isAuthenticated() && request.auth.uid == resource.data.authorId;
    }
    match /sos/{sosId} {
      allow create: if isAuthenticated();
      allow read, update: if isApprovedAdmin();
    }
    match /chats/{chatId} {
      allow read, write: if isAuthenticated() && request.auth.uid in resource.data.participants;
      allow create: if isAuthenticated();
      match /messages/{messageId} { allow read, write: if isAuthenticated(); }
    }
    match /notifications/{notificationId} {
      allow read, update: if isAuthenticated() && request.auth.uid == resource.data.userId;
      allow create: if isAuthenticated();
    }
  }
}
```

**Storage:**
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### 5. Start it up
```bash
npm run dev
```
It should now be running cleanly on `http://localhost:3000`.

## Database Schema Highlights
If you're curious how I structured the data in NoSQL:
- **`users`**: Stores roles (`student` vs `admin`), auth status, and college info.
- **`posts`**: Tied to `authorId`, with nested arrays for basic likes and comments.
- **`sos`**: Records the sender's geolocation (`latitude`/`longitude`), status (`active`/`resolved`), and exactly who resolved it.
- **`chats` & `messages`**: `chats` holds the participant arrays and last message timestamp, while `messages` is a subcollection for the actual text/images.

## License
MIT. Feel free to fork it, break it, and use it for your own campus!
