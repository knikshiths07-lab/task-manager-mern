# ✅ Task Manager — MERN Stack Application

> **Full-stack Task Manager** built with React.js, Node.js, Express.js, and MongoDB.  
> Features JWT authentication, protected routes, and full CRUD task management.

---

## 📁 Project Structure

```
task-manager-mern/
├── package.json              ← Root: runs both servers with "npm run dev"
│
├── server/                   ← Node.js + Express backend
│   ├── index.js              ← Server entry point
│   ├── package.json
│   ├── .env.example          ← Copy this to .env and fill in values
│   ├── config/
│   │   └── db.js             ← MongoDB connection
│   ├── models/
│   │   ├── User.js           ← User schema (bcrypt password hashing)
│   │   └── Task.js           ← Task schema
│   ├── middleware/
│   │   └── auth.js           ← JWT verification middleware
│   └── routes/
│       ├── auth.js           ← POST /api/auth/register, /login, GET /me
│       └── tasks.js          ← Full CRUD: /api/tasks
│
└── client/                   ← React.js frontend
    ├── package.json
    ├── public/
    │   └── index.html
    └── src/
        ├── App.js            ← Routes + auth guards
        ├── index.js
        ├── index.css         ← Global styles + CSS variables
        ├── api/
        │   └── axios.js      ← Pre-configured HTTP client (auto-injects JWT)
        ├── context/
        │   └── AuthContext.js← Global auth state (login/logout/register)
        ├── pages/
        │   ├── LoginPage.js
        │   ├── RegisterPage.js
        │   └── Dashboard.js  ← Main task management page
        └── components/
            ├── Navbar.js
            ├── TaskCard.js   ← Single task display (toggle/edit/delete)
            └── TaskModal.js  ← Edit task dialog
```

---

## 🚀 Quick Start (VS Code)

### Step 1 — Install Prerequisites

Make sure these are installed on your machine:

| Tool | Download Link |
|------|--------------|
| Node.js (v18+) | https://nodejs.org |
| MongoDB Community | https://www.mongodb.com/try/download/community |
| VS Code | https://code.visualstudio.com |
| Git | https://git-scm.com |

### Step 2 — Open Project in VS Code

```bash
# Open VS Code in the project folder
code task-manager-mern
```

Or: **File → Open Folder → select `task-manager-mern`**

### Step 3 — Set Up Environment Variables

```bash
# In the /server folder, copy the example file
cp server/.env.example server/.env
```

Then open `server/.env` and fill in your values:

```env
# For LOCAL MongoDB (simplest — no account needed):
MONGO_URI=mongodb://localhost:27017/taskmanager

# For MongoDB Atlas (cloud — see MongoDB setup below):
# MONGO_URI=mongodb+srv://youruser:yourpassword@cluster.xxxxx.mongodb.net/taskmanager

JWT_SECRET=any_long_random_string_like_this_abc123xyz789
JWT_EXPIRES_IN=7d
PORT=5000
```

### Step 4 — Install All Dependencies

Open the **VS Code Terminal** (`Ctrl + ~` or View → Terminal):

```bash
# From the root folder (task-manager-mern/)
npm run install-all
```

This installs packages for root, server, and client in one command.

### Step 5 — Start the App

```bash
npm run dev
```

This runs **both** the backend and frontend simultaneously:
- 🟢 **Backend API** → http://localhost:5000
- 🟢 **React Frontend** → http://localhost:3000

Your browser should automatically open at `http://localhost:3000`.

---

## 🍃 MongoDB Setup

### Option A — Local MongoDB (Recommended for development)

1. Download & install [MongoDB Community Server](https://www.mongodb.com/try/download/community)
2. Start MongoDB service:
   - **Windows**: MongoDB starts automatically as a service
   - **Mac**: `brew services start mongodb-community`
   - **Linux**: `sudo systemctl start mongod`
3. Use this in your `.env`:
   ```
   MONGO_URI=mongodb://localhost:27017/taskmanager
   ```

### Option B — MongoDB Atlas (Free cloud database)

1. Go to [cloud.mongodb.com](https://cloud.mongodb.com) → Sign up (free)
2. Create a new project → Build a Database → **Free tier (M0)**
3. Set username + password → remember them!
4. **Network Access** → Add IP Address → **Allow Access From Anywhere** (`0.0.0.0/0`)
5. **Database** → Connect → Drivers → Copy the connection string
6. Replace `<password>` with your password and paste into `.env`:
   ```
   MONGO_URI=mongodb+srv://youruser:yourpassword@cluster0.abc123.mongodb.net/taskmanager
   ```

---

## 🔌 VS Code Extensions (Recommended)

Install these for the best development experience:

| Extension | ID | Purpose |
|-----------|----|---------|
| **ES7+ React Snippets** | `dsznajder.es7-react-js-snippets` | React shortcuts |
| **Prettier** | `esbenp.prettier-vscode` | Code formatting |
| **ESLint** | `dbaeumer.vscode-eslint` | Catch JS errors |
| **MongoDB for VS Code** | `mongodb.mongodb-vscode` | Browse your DB |
| **Thunder Client** | `rangav.vscode-thunder-client` | Test API routes |
| **Auto Rename Tag** | `formulahendry.auto-rename-tag` | HTML/JSX editing |

Install all at once by searching each ID in the Extensions panel (`Ctrl+Shift+X`).

---

## 🌐 API Endpoints

### Auth Routes
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | `{username, email, password}` | Create account |
| POST | `/api/auth/login` | `{email, password}` | Login → get token |
| GET | `/api/auth/me` | — | Get current user (auth required) |

### Task Routes (all require `Authorization: Bearer <token>`)
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| GET | `/api/tasks` | — | Get all user tasks |
| POST | `/api/tasks` | `{title, description?, priority?}` | Create task |
| PUT | `/api/tasks/:id` | `{title?, description?, priority?, completed?}` | Update task |
| DELETE | `/api/tasks/:id` | — | Delete task |
| PATCH | `/api/tasks/:id/toggle` | — | Toggle completed |

---

## 🔧 Common Errors & Fixes

### ❌ `Cannot connect to MongoDB`
```
✅ Fix: Make sure MongoDB is running locally:
  - Windows: Check Services app for "MongoDB"
  - Mac: brew services start mongodb-community
  - Or switch to Atlas and update MONGO_URI in .env
```

### ❌ `Module not found` errors
```
✅ Fix: Run npm install in the failing folder:
  cd server && npm install
  cd ../client && npm install
```

### ❌ Port 5000 already in use
```
✅ Fix: Change PORT in server/.env to 5001
  Then update client/src/api/axios.js baseURL to /api (no change needed,
  the proxy in client/package.json handles it automatically)
```

### ❌ `JWT_SECRET is not defined`
```
✅ Fix: Make sure you created server/.env (not just .env.example)
  cp server/.env.example server/.env
  Then fill in the values.
```

### ❌ React app opens but can't reach API
```
✅ Fix: Confirm backend is running on port 5000.
  The "proxy" field in client/package.json forwards /api calls to it.
  Both servers must be running simultaneously (use npm run dev from root).
```

### ❌ `CORS error` in browser console
```
✅ Fix: This usually means the backend isn't running.
  Start the server: cd server && npm run dev
```

---

## 🛠 Available Scripts

From the **root folder**:
```bash
npm run dev          # Start both backend + frontend
npm run server       # Start only backend (port 5000)
npm run client       # Start only frontend (port 3000)
npm run install-all  # Install all dependencies
```

From the **server folder**:
```bash
npm run dev   # Start with nodemon (auto-restarts on save)
npm start     # Start without auto-restart
```

From the **client folder**:
```bash
npm start     # Start React development server
npm run build # Build for production
```

---

## 🔐 How JWT Authentication Works

1. User registers/logs in → server creates a **signed JWT token**
2. Token is stored in `localStorage` on the client
3. Every API request includes the token in the header:  
   `Authorization: Bearer eyJhbGci...`
4. The `protect` middleware on the server **verifies** the token
5. If valid → the route runs; if invalid/missing → 401 Unauthorized
6. Token expires after 7 days (configurable in `.env`)

---

## 📝 Tech Stack Summary (for resume)

- **Frontend**: React.js 18, React Router v6, Axios, Context API
- **Backend**: Node.js, Express.js
- **Database**: MongoDB, Mongoose ODM
- **Auth**: JWT (jsonwebtoken), bcryptjs password hashing
- **Dev Tools**: nodemon, concurrently, dotenv

---

*Built as a portfolio project demonstrating full-stack MERN development skills.*
