# Campus Connect - Project Breakdown

Welcome! I put together this summary to document the thought process behind **Campus Connect**, how it's structured, and what I learned building it. If you're looking at the source code, hopefully, this makes navigating it a bit easier.

## The "Why"
I noticed a gap in how students coordinate daily things (like sharing a cab home or finding notes) and handle emergencies. Often, campus security is a phone call away, but in a panic, you might not know exactly where you are. I wanted to build a single platform that handles the social/coordination side but has a robust, real-time SOS feature baked in.

## Folder Structure

Here's how I organized the codebase. Standard React layout, but kept things fairly flat to avoid deep imports.

```text
campus-connect/
├── src/
│   ├── components/          # Reusable UI stuff (Buttons, Modals, the Sidebar)
│   ├── context/             # Just AuthContext to keep track of the user globally
│   ├── pages/               # The main views (Feed, Chat, SOS Dashboard)
│   ├── services/            # Firebase config and wrappers (firestore.js does the heavy lifting)
│   ├── utils/               # Formatting dates, simple helpers
│   ├── App.jsx              # Routing setup
│   └── main.jsx             # React DOM root
├── .env                     # Local secrets (don't commit this!)
├── tailwind.config.js       # Theming
└── package.json
```

## Key Technical Decisions & Features

### 1. Real-time Everything
I relied heavily on Firebase's `onSnapshot` listeners. 
- **The Chat**: Needed to feel snappy, so polling wouldn't cut it. Firestore pushes updates instantly to the UI.
- **The SOS Dashboard**: When an admin is looking at the dashboard, emergency alerts bypass the need to reload. If a student hits SOS, it pops onto the admin's screen in milliseconds.

### 2. Location Tracking (Navigator API)
For the SOS feature, I tapped into the browser's native `navigator.geolocation` API. 
*Challenge:* Getting high accuracy. I had to make sure the app forces a fresh GPS check rather than using a cached location so admins know exactly where to send help.

### 3. Role-Based Security
It wasn't enough to just hide UI elements from students. I had to secure it at the database level.
- I wrote custom Firestore security rules to ensure that even if someone hacked the frontend, they couldn't query the `sos` collection unless their auth token and database document confirmed they were an *approved* admin.

### 4. UPI Integration
A lot of student transactions happen via UPI (in India). Instead of building a complex payment gateway, I utilized UPI deep links (`upi://pay?...`). It automatically opens Google Pay, PhonePe, etc., on the user's phone, making peer-to-peer splitting super easy.

## What I Learned
- **React State Management**: Juggling real-time listeners inside `useEffect` hooks taught me a lot about cleanup functions and avoiding memory leaks.
- **Tailwind**: It sped up my workflow tremendously once I got past the messy JSX markup. Building responsive layouts (especially the collapsible sidebar) was a breeze.
- **Data Modeling in NoSQL**: Moving from relational tables to Firestore documents forced me to think differently about data duplication. (e.g., storing the user's name on the post document directly so I don't have to query the user table hundreds of times).

## Future Ideas
I might add these down the road if I find the time:
- **Push Notifications**: Right now, you only get alerts if the app is open. Web Push API would be a solid addition.
- **College E-mail Verification**: Locking signups to `.edu` or specific college domains.
- **Dark Mode**: Because everyone loves dark mode.

---

That's the gist of it! Check out the `README.md` if you want to run it yourself.
