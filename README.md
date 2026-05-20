# 🎓 Student Management System

A full-stack **CRUD** application for managing student records, built with **React**, **Node.js**, and **Supabase (PostgreSQL)**.

---

## 🚀 Tech Stack

| Layer     | Technology              |
|-----------|-------------------------|
| Frontend  | React + Vite            |
| Backend   | Node.js + Express       |
| Database  | Supabase (PostgreSQL)   |

---

## ✨ Features

- ➕ **Add** students with full details
- ✏️ **Edit** existing student records
- 🗑️ **Delete** students with confirmation
- 🔍 **Search** by name, email, or course
- 🏷️ **Filter** by Active / Inactive status
- 📊 **Dashboard stats** — Total, Active, Inactive, Courses
- 🔔 **Toast notifications** for all actions
- 📱 **Responsive** design — works on mobile & desktop

---

## 📁 Project Structure

```
student-management/
├── backend/               ← Node.js + Express API
│   ├── server.js          ← Main server & all CRUD routes
│   ├── .env.example       ← Copy to .env and fill credentials
│   └── package.json
└── frontend/              ← React + Vite
    ├── src/
    │   ├── App.jsx        ← Main app component
    │   ├── api.js         ← API service layer
    │   ├── index.css      ← Global dark theme styles
    │   └── components/
    │       ├── StudentForm.jsx
    │       ├── StudentTable.jsx
    │       ├── StatsPanel.jsx
    │       └── DeleteConfirm.jsx
    ├── .env.example
    └── package.json
```

---

## ⚙️ Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/jaiminsathwara1-glitch/student-management.git
cd student-management
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env      # Then fill in your Supabase credentials
npm run dev               # Starts on http://localhost:5000
```

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env      # API URL is pre-configured
npm run dev               # Starts on http://localhost:5173
```

---

## 🔑 Environment Variables

**backend/.env**
```env
DB_CONNECTION_STRING=postgresql://postgres.YOUR_PROJECT:YOUR_PASSWORD@aws-1-ap-south-1.pooler.supabase.com:6543/postgres
PORT=5000
```

**frontend/.env**
```env
VITE_API_URL=http://localhost:5000/api
```

> ⚠️ **Note:** If your Supabase password contains special characters like `@`, replace them with their URL-encoded equivalents (e.g., `@` → `%40`).

---

## 🗄️ Database

The `students` table is **created automatically** on first run. No manual SQL needed!

| Column          | Type      | Notes             |
|-----------------|-----------|-------------------|
| id              | SERIAL    | Primary key       |
| name            | VARCHAR   | Required          |
| email           | VARCHAR   | Required, unique  |
| phone           | VARCHAR   | Optional          |
| course          | VARCHAR   | Required          |
| grade           | VARCHAR   | Optional          |
| enrollment_date | DATE      | Defaults to today |
| status          | VARCHAR   | Active/Inactive   |
| created_at      | TIMESTAMP | Auto              |

---

## 📡 API Endpoints

| Method | Endpoint             | Description          |
|--------|----------------------|----------------------|
| GET    | /api/students        | Get all students     |
| GET    | /api/students/:id    | Get single student   |
| POST   | /api/students        | Create student       |
| PUT    | /api/students/:id    | Update student       |
| DELETE | /api/students/:id    | Delete student       |
| GET    | /api/stats           | Get dashboard stats  |
| GET    | /api/health          | Server health check  |
