# EduManage — Student Management System

EduManage is a full-stack Student Management System with Role-Based Access Control (RBAC) built using **React 19**, **TypeScript**, **Tailwind CSS v4**, **Express**, **PostgreSQL** (Drizzle ORM), and **Firebase Authentication**.

It separates administrative operations from student self-service workflows: **Admins** authenticate with email and password to manage student records and academic statistics, while **Students** authenticate via Google Sign-In or email/password to view only their own profile and enrollment details.

---

## Key Features

### Role-Based Access Control (RBAC)
- **Authoritative Server-Side Roles**: User roles (`ADMIN` and `STUDENT`) are stored in PostgreSQL and verified on every protected request via Express middleware (`requireAuth` and `requireRole`).
- **Role-Aware Redirects & Route Guards**:
  - `ADMIN` users are directed to `/admin/dashboard` with full access to student management and analytics.
  - `STUDENT` users are directed to `/student/dashboard` and cannot access administrative routes or APIs.
  - Unauthorized route access renders a dedicated `/access-denied` view with a one-click redirect back to the user's permitted dashboard.
- **Privilege Escalation Prevention**: Public student registration and Google Sign-In always assign `STUDENT` by default and never permit client-supplied roles. Existing admin accounts preserve their `ADMIN` role across logins.
- **Quick Demo Access**: One-click **Demo Student** and **Demo Admin** sign-in buttons on `/login` allow visitors to test both portals immediately without manual account setup (can be disabled via `DISABLE_DEMO_LOGIN=true`).

### Admin Portal (`/admin/*`)
- **Overview Dashboard**: Live KPI cards (total students, active rate, programs offered, latest enrollment code), recent student enrollments table, and department distribution breakdown.
- **Student Directory & Search**: Debounced server/client filtering by full name, student code, email, or course, plus status filtering (`All`, `Active`, `Inactive`, `Graduated`).
- **Full CRUD Workflows**: Create, inspect, edit, and delete student records with server-side validation, duplicate conflict handling, and confirmation dialogs.

### Student Portal (`/student/dashboard`)
- **Self-Service Academic Profile**: Displays the authenticated student's personal details, enrollment status, student code, course, academic year, and enrollment date fetched from `GET /api/student/profile`.
- **Safe Record Linking**: Supports email/password registration tied to a pre-enrolled student record (verified against `studentCode`) as well as Google Sign-In.

### Responsive UI
- Adapts cleanly across mobile (`320px–640px`), tablet (`768px`), and desktop viewports with collapsible navigation, mobile-friendly touch targets (`40px–44px+`), responsive tables/card grids, and tabular numerals for consistent numeric alignment.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, React Router v7, Tailwind CSS v4, Lucide Icons |
| **Backend** | Node.js, Express, `tsx`, custom `scrypt` password hashing, HMAC-SHA256 admin session tokens |
| **Database** | PostgreSQL with Drizzle ORM (`pg` + `drizzle-kit`) |
| **Authentication** | Firebase Authentication (Google Sign-In + `firebase-admin` token verification) & PostgreSQL-backed email/password auth |
| **API Testing** | Postman Collection & Environment (`/postman`) |

---

## RBAC Route & Permission Matrix

| Route / Capability | Guest | `STUDENT` | `ADMIN` |
| :--- | :---: | :---: | :---: |
| `/login` | Yes | Redirects to `/student/dashboard` | Redirects to `/admin/dashboard` |
| `/student/dashboard` | Redirects to `/login` | Yes (own record only) | Redirects to `/access-denied` |
| `/admin/dashboard` | Redirects to `/login` | Redirects to `/access-denied` | Yes |
| `/admin/students`, `/new`, `/:id`, `/:id/edit` | Redirects to `/login` | Redirects to `/access-denied` | Yes |
| `/access-denied` | Redirects to `/login` | Yes | Yes |
| `GET /api/student/profile` | `401` | `200` (own record) | `403` |
| `/api/students/*` (CRUD) | `401` | `403` | `200` / `201` / `204` |

---

## Database Schema (`src/db/schema.ts`)

1. **`users`**
   - `id` (serial PK), `uid` (unique), `email`, `display_name`, `password_hash`, `role` (`'ADMIN' | 'STUDENT'`, default `'STUDENT'`), `created_at`
2. **`admin_credentials`**
   - `id` (serial PK), `account_key` (unique), `email` (unique), `display_name`, `password_hash`, `role` (default `'ADMIN'`), `created_at`, `updated_at`
3. **`students`**
   - `id` (serial PK), `user_id` (nullable FK -> `users.id`, `ON DELETE SET NULL`), `student_code` (unique), `full_name`, `email` (unique), `course`, `year`, `status`, `enrolled_date`, `created_at`, `updated_at`

---

## Project Structure

```text
├── postman/
│   ├── EduManage.postman_collection.json
│   └── EduManage.postman_environment.json
├── server/
│   ├── app.ts                    # Express middleware & API router mounting
│   ├── controllers/              # Auth & student request handlers
│   ├── middleware/               # Rate limiting, payload validation, error handlers
│   ├── repositories/             # Drizzle ORM queries for auth & students
│   ├── routes/                   # /api/health, /api/auth, /api/students, /api/student
│   └── utils/                    # scrypt password hashing & HMAC-SHA256 token helpers
├── src/
│   ├── components/               # ProtectedRoute, SignInCard, StatCard, StudentTable, modals
│   ├── context/                  # StudentsContext (auth state, role resolution, student CRUD)
│   ├── db/                       # Drizzle PostgreSQL client, schema, drizzle.config.ts
│   ├── layouts/                  # MainLayout (sidebar, responsive top bar)
│   ├── lib/                      # Firebase client/admin setup, route role helpers
│   ├── middleware/               # Express RBAC auth middleware (requireAuth, requireRole)
│   ├── pages/                    # LoginPage, DashboardPage, StudentsPage, StudentDashboardPage, etc.
│   ├── services/                 # Typed fetch wrappers for auth & student APIs
│   ├── types/                    # Shared TypeScript interfaces
│   ├── App.tsx                   # Route definitions & role-based guards
│   └── main.tsx                  # React entry point
├── server.ts                     # Express + Vite unified server entry point
├── .env.example                  # Environment variable template
├── firebase-applet-config.example.json
└── package.json
```

---

## Getting Started

### Prerequisites
- **Node.js** 20+
- **PostgreSQL** database instance
- **Firebase project** with Google Sign-In enabled (for student Google authentication)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your PostgreSQL and server settings:

```bash
cp .env.example .env
```

Key variables:
- `PORT` — Server port (defaults to `3000`)
- `APP_URL` — Public base URL of the app
- `SQL_HOST`, `SQL_USER`, `SQL_PASSWORD`, `SQL_DB_NAME` — PostgreSQL runtime connection parameters
- `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD` — PostgreSQL credentials used by `drizzle-kit` for schema pushes
- `ADMIN_EMAIL` & `ADMIN_PASSCODE` *(optional)* — Server-side admin override credentials; leave `ADMIN_PASSCODE` empty in development to claim an admin account on first run via `POST /api/auth/setup`
- `ADMIN_SESSION_SECRET` *(recommended in production)* — Secret used to sign `adm.*` HMAC-SHA256 admin session tokens
- `DISABLE_DEMO_LOGIN` *(optional)* — Set to `true` to hide and disable the one-click Demo Student / Demo Admin sign-in endpoint

### 3. Configure Firebase
Copy the example Firebase config file and add your Firebase web app credentials:

```bash
cp firebase-applet-config.example.json firebase-applet-config.json
```

> `firebase-applet-config.json` and `.env` are ignored by Git so credentials are never committed.

### 4. Push Database Schema
```bash
npx drizzle-kit push --config=src/db/drizzle.config.ts
```

### 5. Run the Application
Development server (Express API + Vite SPA on port `3000`):
```bash
npm run dev
```

Production build and start:
```bash
npm run build
NODE_ENV=production npm start
```

---

## REST API Overview

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | API health check |
| `GET` | `/api/auth/status` | Public | Returns admin setup / env configuration status |
| `POST` | `/api/auth/setup` | Public (one-time) | Claims the initial primary admin account if unclaimed |
| `POST` | `/api/auth/login` | Public | Admin email/password login (`adm.*` Bearer token) |
| `POST` | `/api/auth/demo` | Public | One-click portfolio demo session (`STUDENT` or `ADMIN`) |
| `POST` | `/api/auth/student/register` | Public | Student email/password registration (assigns `STUDENT`) |
| `POST` | `/api/auth/student/login` | Public | Student email/password login |
| `POST` | `/api/auth/logout` | Public | Client logout acknowledgment |
| `GET` | `/api/auth/me` | Authenticated | Resolves current user & authoritative DB role |
| `GET` | `/api/students` | `ADMIN` | List/search students (`?search=&status=`) |
| `GET` | `/api/students/:id` | `ADMIN` | Fetch a single student by ID |
| `POST` | `/api/students` | `ADMIN` | Create a new student record |
| `PUT` | `/api/students/:id` | `ADMIN` | Update an existing student record |
| `DELETE` | `/api/students/:id` | `ADMIN` | Delete a student record |
| `GET` | `/api/student/profile` | `STUDENT` | Fetch only the signed-in student's own record |

---

## API Testing with Postman

Import both files from `/postman` into Postman:
1. `postman/EduManage.postman_collection.json`
2. `postman/EduManage.postman_environment.json`

Set `baseUrl` in the imported Postman environment to your running server URL (e.g., `http://localhost:3000` locally or your deployed Cloud Run / preview URL), select the environment, and run requests in order (`Health Check` -> `Auth` -> `Admin CRUD` / `Student Portal`).

---

## Available Scripts

| Script | Description |
| :--- | :--- |
| `npm run dev` | Starts Express + Vite middleware server on port `3000` |
| `npm run build` | Builds the production Vite bundle into `dist/` |
| `npm start` | Runs `server.ts` via `tsx` |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm run clean` | Removes `dist/` and compiled server artifacts |
