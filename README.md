# TaskFlow — Full-Stack MERN To-Do List

TaskFlow is a beginner-friendly full-stack To-Do List web application built with the **MERN Stack** (**M**ongoDB, **E**xpress.js, **R**eact.js, and **N**ode.js). Tasks are stored permanently in MongoDB through a real REST API, so they remain saved even after refreshing the browser.

---

## Features

- **Create Tasks** with a required title (max 120 chars, trimmed) and optional description (max 1000 chars)
- **View Tasks** fetched live from MongoDB with title, description, status badge, and creation date
- **Edit Tasks** inline using the same clean form
- **Toggle Complete / Pending** status with visual strikethrough and status badges
- **Delete Tasks** with an inline confirmation step before removing from MongoDB
- **Filter & Search** by `All`, `Pending`, or `Completed`, plus instant search by task title
- **Task Summary Counters** for Total, Pending, and Completed tasks
- **Polished UI States**: loading spinner, empty database state, no filter results state, validation messages, success feedback, and API error messages with Retry
- **Accessible & Responsive**: semantic labels, keyboard focus rings, disabled controls while requests are pending, light/dark mode support, and mobile/tablet/desktop layout

---

## Tech Stack

- **Frontend:** React 19, Vite 8, Axios, plain CSS
- **Backend:** Node.js, Express 5, Mongoose 9, CORS, dotenv, nodemon
- **Database:** MongoDB (Local MongoDB 8.0 or MongoDB Atlas)

---

## Project Folder Structure

```text
d:\TO DO list\
├── backend/
│   ├── config/
│   │   └── db.js                 # Connects Mongoose to MongoDB
│   ├── models/
│   │   └── Task.js               # Mongoose schema and Task model
│   ├── controllers/
│   │   └── taskController.js     # CRUD business logic and validation
│   ├── routes/
│   │   └── taskRoutes.js         # Maps /api/tasks URLs to controllers
│   ├── middleware/
│   │   └── errorMiddleware.js    # 404 handler and central JSON error handler
│   ├── app.js                    # Express app setup, CORS, JSON parsing, routes
│   ├── server.js                 # Loads .env, connects DB, starts server
│   ├── .env                      # Local env variables (ignored by Git)
│   ├── .env.example              # Safe placeholder template
│   ├── .gitignore
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── FilterTabs.jsx    # All / Pending / Completed filter buttons
│   │   │   ├── TaskForm.jsx      # Add & Edit task form with validation
│   │   │   ├── TaskItem.jsx      # Single task card with toggle, edit, delete confirm
│   │   │   └── TaskList.jsx      # Loading, empty, no-results, and task list states
│   │   ├── services/
│   │   │   └── taskService.js    # Reusable Axios API functions
│   │   ├── App.jsx               # Main page layout, state, and API coordination
│   │   ├── App.css               # TaskFlow component and responsive styles
│   │   ├── index.css             # Base theme variables (light/dark mode)
│   │   └── main.jsx              # React entry point
│   ├── .env                      # Frontend API URL (ignored by Git)
│   ├── .env.example              # Safe placeholder template
│   ├── index.html
│   └── package.json
├── .gitignore
└── README.md
```

*(Note: This project preserves the workspace's existing `backend/` and `frontend/` folder names rather than renaming them to `server/` and `client/`.)*

---

## Environment Variables

Never commit `.env` files with real database passwords.

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/taskflow
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

- Using **MongoDB Atlas** instead? Replace `MONGODB_URI` with your Atlas connection string (including your password and `/taskflow` database name).

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

---

## How to Run the Project

### 1. Make sure MongoDB is running

- **Local MongoDB (Windows):** Open PowerShell as Administrator and run:
  ```powershell
  Start-Service MongoDB
  ```
- **Or MongoDB Atlas:** Make sure your cluster is active, your IP is allowed in Network Access, and `MONGODB_URI` in `backend/.env` is updated.

### 2. Start the Backend (Terminal 1)

```powershell
cd "d:\TO DO list\backend"
npm install
npm run dev
```

You should see:
- `MongoDB connected: ...`
- `TaskFlow API server running at http://localhost:5000`
- Health check: `http://localhost:5000/api/health`

### 3. Start the Frontend (Terminal 2)

```powershell
cd "d:\TO DO list\frontend"
npm install
npm run dev
```

Open the local URL printed in Terminal 2 (usually `http://localhost:5173`).

### 4. Stop the Project

Press `Ctrl + C` in each terminal.

---

## REST API Endpoints

Base URL: `http://localhost:5000/api`

| Method | Route | Purpose | Success Status |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Check if API is running | `200` |
| `GET` | `/api/tasks` | List all tasks (newest first) | `200` |
| `GET` | `/api/tasks/:id` | Get a single task by ID | `200` |
| `POST` | `/api/tasks` | Create a new task | `201` |
| `PUT` | `/api/tasks/:id` | Update task title & description | `200` |
| `PATCH` | `/api/tasks/:id/toggle` | Toggle `completed` true/false | `200` |
| `DELETE` | `/api/tasks/:id` | Delete a task | `200` |

### Error Status Codes

- `400 Bad Request` — Missing/empty/too-long title, invalid field type, invalid JSON, or invalid MongoDB ID format
- `404 Not Found` — Task ID does not exist or unknown route
- `500 Internal Server Error` — Unexpected server error (stack trace hidden outside `development`)

---

## Build & Lint Commands

```powershell
# Frontend lint check
npm --prefix "d:\TO DO list\frontend" run lint

# Frontend production build
npm --prefix "d:\TO DO list\frontend" run build
```

---

## Troubleshooting

| Problem | What to Check |
| --- | --- |
| `npm` command not found | Install Node.js LTS, restart terminal, run `node -v` and `npm -v`. |
| MongoDB connection error | Verify local `MongoDB` service is running (`Start-Service MongoDB`), or verify your Atlas `MONGODB_URI`, username/password, and Network Access IP list. |
| Frontend cannot reach API | Make sure both terminals are running, check `VITE_API_BASE_URL` matches backend port (`5000`), and check `CLIENT_URL` in `backend/.env` matches Vite URL (`http://localhost:5173`). |
| Port already in use | Stop the old Node process or change `PORT` in `backend/.env` and update `VITE_API_BASE_URL`. |
| Tasks disappear after refresh | Confirm backend logs show `MongoDB connected` and `GET /api/tasks` returns `200` in browser DevTools → Network tab. |
| Module/import error | Confirm you ran `npm install` inside the right folder (`backend/` or `frontend/`) and check import paths/casing. |
