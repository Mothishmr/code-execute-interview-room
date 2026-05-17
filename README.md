# CodeInterview — Collaborative Coding & Technical Interview Platform

A full-stack platform for practicing coding problems and conducting live technical interviews with real-time collaboration.

---

## Features

- **Authentication** — Register/Login with JWT, role-based access (Candidate / Admin)
- **Problem Library** — Browse, search, and filter coding problems by difficulty and tags
- **Code Editor** — Monaco Editor with multi-language support (JavaScript, Python, C++, Java)
- **Code Execution** — Run code with custom input via Judge0 API
- **Submission System** — Submit against hidden test cases, get verdicts (Accepted, Wrong Answer, TLE, etc.)
- **Interview Rooms** — Real-time collaborative editor via Socket.IO, share a 6-char room code
- **Dashboard** — Track solved problems, attempted, score, and submission history
- **Leaderboard** — Global rankings by score and problems solved
- **Admin Panel** — Manage questions (create/edit/delete), view platform analytics

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router v6 |
| Editor | Monaco Editor (`@monaco-editor/react`) |
| Real-time | Socket.IO Client |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| WebSocket | Socket.IO |
| Code Execution | Judge0 CE via RapidAPI |

---

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── config/        # MongoDB connection
│   │   ├── controllers/   # Route logic
│   │   ├── middleware/     # Auth, error handler
│   │   ├── models/        # Mongoose schemas
│   │   ├── routes/        # Express routers
│   │   ├── services/      # Judge0 integration
│   │   ├── sockets/       # Socket.IO handlers
│   │   └── utils/         # Helpers
│   └── server.js
│
└── frontend/
    └── src/
        ├── api/            # Axios API calls
        ├── components/     # Reusable UI components
        ├── context/        # Auth & Theme contexts
        ├── hooks/          # Custom hooks
        ├── pages/          # Route pages
        ├── sockets/        # Socket.IO client
        └── utils/          # Constants & formatters
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (free tier works)
- RapidAPI account with Judge0 CE subscription (free tier)

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Environment Variables

**`backend/.env`**
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/interview-platform
JWT_SECRET=your_super_secret_jwt_key
JUDGE0_API_KEY=your_rapidapi_key
JUDGE0_BASE_URL=https://judge0-ce.p.rapidapi.com
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

**`frontend/.env`**
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

### 3. Get Judge0 API Key

1. Go to [RapidAPI — Judge0 CE](https://rapidapi.com/judge0-official/api/judge0-ce)
2. Sign up / log in
3. Subscribe to the **Basic (free)** plan
4. Copy your `X-RapidAPI-Key` and paste it into `JUDGE0_API_KEY`

### 4. Run

```bash
# Terminal 1 — Backend
cd backend
npm run dev

# Terminal 2 — Frontend
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### 5. Create Admin User

Register a user normally, then update their role in MongoDB Atlas:

```js
// In MongoDB Atlas Data Explorer or mongosh:
db.users.updateOne({ email: "admin@example.com" }, { $set: { role: "admin" } })
```

---

## REST API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/auth/me` | JWT | Current user |
| GET | `/api/questions` | JWT | List questions |
| GET | `/api/questions/:id` | JWT | Get question |
| POST | `/api/questions` | Admin | Create question |
| PUT | `/api/questions/:id` | Admin | Update question |
| DELETE | `/api/questions/:id` | Admin | Delete question |
| POST | `/api/submissions/execute` | JWT | Run code |
| POST | `/api/submissions` | JWT | Submit code |
| GET | `/api/submissions/me` | JWT | My submissions |
| GET | `/api/submissions/:id/status` | JWT | Submission status |
| POST | `/api/rooms/create` | JWT | Create room |
| GET | `/api/rooms/:code` | JWT | Get room |
| GET | `/api/leaderboard` | JWT | Global leaderboard |
| GET | `/api/admin/stats` | Admin | Platform stats |
| GET | `/api/admin/users` | Admin | All users |

## Socket.IO Events

| Event (Client → Server) | Payload | Description |
|---|---|---|
| `join-room` | `{ roomCode }` | Join an interview room |
| `leave-room` | `{ roomCode }` | Leave the room |
| `code-change` | `{ roomCode, content }` | Sync editor content |
| `language-change` | `{ roomCode, language }` | Sync language |
| `cursor-change` | `{ roomCode, position }` | Sync cursor |

| Event (Server → Client) | Payload | Description |
|---|---|---|
| `room-joined` | `{ editorContent, language }` | Initial room state |
| `code-sync` | `{ content, from }` | Remote code update |
| `language-sync` | `{ language }` | Remote language update |
| `room-users-update` | `{ participants }` | Participant list update |

---

## Deployment

### Backend → Render

1. Push `backend/` to a GitHub repository
2. Create a new **Web Service** on [Render](https://render.com)
3. Set **Build Command**: `npm install`
4. Set **Start Command**: `node server.js`
5. Add all environment variables from `backend/.env` in the Render dashboard
6. Set `CLIENT_URL` to your Vercel frontend URL
7. Deploy

### Frontend → Vercel

1. Push `frontend/` to a GitHub repository
2. Import project on [Vercel](https://vercel.com)
3. Framework preset: **Vite**
4. Add environment variables:
   - `VITE_API_URL` = `https://your-backend.onrender.com/api`
   - `VITE_SOCKET_URL` = `https://your-backend.onrender.com`
5. Deploy

### Database → MongoDB Atlas

1. Create a free cluster at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a database user with read/write access
3. Under **Network Access**, add `0.0.0.0/0` to allow Render's dynamic IPs
4. Copy the connection string into `MONGODB_URI`

---

## License

MIT
