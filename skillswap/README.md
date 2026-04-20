# ⚡ SkillSwap Platform — MEAN Stack

> A full-stack skill barter platform where users exchange skills instead of money.
> Built with MongoDB · Express.js · Angular · Node.js · Socket.IO

---

## 📁 Project Structure

```
skillswap/
├── backend/                  ← Node.js + Express API
│   ├── server.js             ← Entry point
│   ├── .env                  ← Environment variables
│   ├── models/               ← MongoDB Mongoose models
│   │   ├── User.js
│   │   ├── SwapRequest.js
│   │   ├── Message.js
│   │   └── Rating.js
│   ├── routes/               ← API route definitions
│   ├── controllers/          ← Business logic
│   ├── middleware/
│   │   └── auth.js           ← JWT middleware
│   └── socket/
│       └── chat.js           ← Socket.IO real-time chat
│
└── frontend/                 ← Angular 17 app
    └── src/app/
        ├── components/
        │   ├── auth/         ← Login, Register
        │   ├── dashboard/    ← Main dashboard
        │   ├── profile/      ← My profile, View profile
        │   ├── match/        ← Skill matching
        │   ├── swap/         ← Swap requests
        │   ├── chat/         ← Chat list + room
        │   └── shared/       ← Navbar
        ├── services/         ← Auth, API, Socket services
        ├── guards/           ← Auth guard
        ├── models/           ← TypeScript interfaces
        └── interceptors/     ← JWT interceptor
```

---

## 🚀 STEP-BY-STEP SETUP GUIDE

---

### STEP 1 — Install Prerequisites

Make sure you have these installed:

```bash
# Check versions
node --version     # Need v18+
npm --version      # Need v9+
mongod --version   # Need v6+
```

**Install if missing:**
- Node.js → https://nodejs.org (Download LTS)
- MongoDB → https://www.mongodb.com/try/download/community
- Angular CLI → `npm install -g @angular/cli`

---

### STEP 2 — Start MongoDB

```bash
# On Windows (run as admin)
net start MongoDB

# On Mac
brew services start mongodb-community

# On Linux
sudo systemctl start mongod

# Or just run manually
mongod --dbpath /data/db
```

Verify MongoDB is running:
```bash
mongosh
# You should see a > prompt
# Type: show dbs
# Type: exit
```

---

### STEP 3 — Setup Backend

```bash
# Navigate to backend folder
cd skillswap/backend

# Install all dependencies
npm install

# The .env file is already created. Verify it has:
cat .env
# PORT=5000
# MONGO_URI=mongodb://localhost:27017/skillswap
# JWT_SECRET=your_super_secret_jwt_key_change_this_in_production_2024
# JWT_EXPIRE=7d
```

**IMPORTANT:** Change `JWT_SECRET` to your own secret string in production!

Start the backend:
```bash
# Development (auto-restart on file changes)
npm run dev

# OR Production
npm start
```

You should see:
```
✅ MongoDB Connected
🚀 Server running on port 5000
```

Test the API:
```bash
curl http://localhost:5000/api/auth/me
# Should return: {"success":false,"message":"Not authorized, no token"}
```

---

### STEP 4 — Setup Frontend

Open a **new terminal window**:

```bash
# Navigate to frontend folder
cd skillswap/frontend

# Install all Angular dependencies (takes 2–3 minutes)
npm install

# Start the Angular dev server
npm start
# OR
ng serve
```

You should see:
```
** Angular Live Development Server is listening on localhost:4200 **
✔ Compiled successfully.
```

Open your browser: **http://localhost:4200**

---

### STEP 5 — Create Your First Account

1. Go to http://localhost:4200/register
2. Fill in name, email, password
3. You'll be redirected to your profile page
4. Add your **Skills Offered** (what you can teach)
5. Add your **Skills Wanted** (what you want to learn)
6. Click **Save Profile**

---

### STEP 6 — Test the Full Flow

**Test with 2 users:**

1. Register User A: offers Python, wants Graphic Design
2. Register User B: offers Graphic Design, wants Python
3. Login as User A → Go to **Matches**
4. User B should appear as a match!
5. Click **Send Swap Request**
6. Login as User B → Go to **Swaps** → Accept the request
7. Now both can **Chat** in real-time
8. Mark swap as **Complete**
9. Both users can now **Rate** each other

---

## 🔌 API Reference

### Auth Routes
```
POST   /api/auth/register     Register new user
POST   /api/auth/login        Login
GET    /api/auth/me           Get current user (requires token)
```

### User Routes
```
GET    /api/users/profile/:id         View any user profile
PUT    /api/users/profile             Update own profile
GET    /api/users/search?skill=X      Search users by skill
GET    /api/users/notifications       Get notifications
PUT    /api/users/notifications/read  Mark all as read
```

### Match Routes
```
GET    /api/matches             Perfect matches (2-way algorithm)
GET    /api/matches/suggestions Partial matches (1-way)
```

### Swap Routes
```
POST   /api/swaps               Send swap request
GET    /api/swaps               Get all my swaps
PUT    /api/swaps/:id/respond   Accept or reject swap
PUT    /api/swaps/:id/complete  Mark swap as completed
DELETE /api/swaps/:id           Cancel swap
```

### Message Routes
```
POST   /api/messages            Send message (REST fallback)
GET    /api/messages/threads    All conversations
GET    /api/messages/:userId    Conversation with a user
```

### Rating Routes
```
POST   /api/ratings             Submit rating after swap
GET    /api/ratings/:userId     Get user's ratings
```

---

## 🧠 Matching Algorithm Explained

```
✅ PERFECT MATCH (shown in "Matches" tab):
   UserA.skills_offered ∩ UserB.skills_wanted ≠ ∅
   AND
   UserA.skills_wanted  ∩ UserB.skills_offered ≠ ∅

   → Scored by: number of matching skills + user rating

💡 SUGGESTION (shown in "Suggestions" tab):
   UserA.skills_wanted ∩ UserB.skills_offered ≠ ∅
   → One-way partial match
```

---

## 🔄 Socket.IO Events

| Event (Client → Server)  | Description                  |
|--------------------------|------------------------------|
| `user_online`            | User comes online            |
| `join_conversation`      | Join a chat room             |
| `send_message`           | Send a real-time message     |
| `typing`                 | Typing indicator             |
| `stop_typing`            | Stop typing                  |
| `swap_notification`      | Notify swap request          |

| Event (Server → Client)  | Description                  |
|--------------------------|------------------------------|
| `new_message`            | Receive a message            |
| `user_typing`            | Other user is typing         |
| `user_status`            | Online/offline status change |
| `new_notification`       | New notification received    |

---

## 🐛 Common Issues & Fixes

### ❌ "MongoDB connection failed"
```bash
# Make sure MongoDB is running
sudo systemctl start mongod  # Linux
brew services start mongodb-community  # Mac
net start MongoDB  # Windows
```

### ❌ "Cannot find module" errors in backend
```bash
cd backend && npm install
```

### ❌ Angular won't compile
```bash
cd frontend && npm install
# If still fails:
npm install --legacy-peer-deps
```

### ❌ CORS error in browser
- Make sure backend is running on port 5000
- Make sure frontend is on port 4200
- Check that `server.js` has the correct CORS origin

### ❌ Socket.IO not connecting
- Both backend and frontend must be running
- Check browser console for WebSocket errors
- Ensure `socketUrl` in `environment.ts` is correct

### ❌ Avatar upload not working
```bash
# Create uploads folder manually
mkdir backend/uploads
```

---

## 🚀 Extra Features to Add (for higher marks)

### 1. Skill Verification Badge
Add to User model: `verified_skills: [String]`
Create an admin route to verify users' skills

### 2. Video Call (WebRTC)
```bash
npm install simple-peer  # in frontend
```
Use PeerJS or simple-peer for WebRTC video calls

### 3. AI Skill Recommendations
Use OpenAI API:
```javascript
// In matchesController.js
const openai = new OpenAI();
const prompt = `User knows ${skills}. Suggest 5 related skills to learn.`;
const result = await openai.chat.completions.create({...});
```

### 4. Location-Based Matching
Add to User: `location_coords: { lat, lng }`
Use MongoDB's `$near` geospatial query:
```javascript
User.find({ location_coords: { $near: { $geometry: userPoint, $maxDistance: 50000 } } })
```

### 5. Email Notifications
```bash
npm install nodemailer
```
Send email when swap request is received or accepted.

---

## 📦 Build for Production

```bash
# Backend — just runs with Node
cd backend
NODE_ENV=production npm start

# Frontend — build optimized bundle
cd frontend
ng build --configuration=production
# Output in: dist/skillswap-frontend/
# Deploy to: Vercel, Netlify, or serve via Express static
```

---

## 🎯 Marks Checklist

- ✅ User Authentication (JWT)
- ✅ Profile Setup (skills, availability)
- ✅ Skill Matching Algorithm (bidirectional)
- ✅ Real-time Chat (Socket.IO)
- ✅ Swap Request System (send/accept/reject/complete)
- ✅ Rating & Review System
- ✅ Dashboard with stats
- ✅ Notifications system
- ✅ User search
- ✅ Avatar upload
- ✅ Online/offline status
- ✅ Typing indicators
