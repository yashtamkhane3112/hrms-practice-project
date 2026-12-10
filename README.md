# HRMS Practice Project

A small HRMS app I built while learning React and TypeScript. It covers the
basics of a real app: login, role-based access, and CRUD for employees,
departments, attendance and leave requests.

This is a practice project, so the backend is a simple mock API that stores
data in JSON files instead of a real database.

## Screenshots

### Dashboard

![HRMS dashboard showing employee and department summary cards](docs/screenshots/dashboard.png)

### Employee management

![HRMS employee management table with search and department filters](docs/screenshots/employees.png)

### Role based access control

![HRMS access control permission matrix](docs/screenshots/permissions.png)

## What it does

- Login with different roles: **admin**, **manager** and **employee**
- Employees: add/edit/delete, search, filter by department/status, pagination
- Departments: add/edit/delete (a department with employees can't be deleted)
- Attendance: mark present/late/absent/half-day, working hours are calculated
- Leaves: apply for leave, approve/reject from manager or admin side
- Access Control page (admin only): manage roles, give permissions to a role
  from the matrix, and assign roles to users. Employees only see their own
  attendance and leave records.

Roles and permissions are stored as separate tables
(`users`, `roles`, `permissions`, `user_roles`, `role_permissions`), and the
API checks permissions on every request, so changes take effect immediately.

## Tech stack

- Frontend: React 19, TypeScript, React Router, TanStack Query,
  React Hook Form + Zod, Vite
- Backend: Node + Express, JWT (access token + refresh cookie), Zod
- Data: JSON files in `backend/data` (seeded, reset with `npm run reset-data`
  in the backend folder — careful, it overwrites the data files)

## Run it

Terminal 1 — backend:

```bash
cd backend
npm install
npm start        # http://localhost:4000
```

Terminal 2 — frontend:

```bash
cd frontend
npm install
npm run dev      # http://localhost:5173
```

The frontend talks to `/api`, which Vite proxies to the backend on port 4000.

## Demo accounts

| Email               | Password     | Role     |
| ------------------- | ------------ | -------- |
| admin@hrms.local    | admin123     | admin    |
| manager@hrms.local  | manager123   | manager  |
| employee@hrms.local | employee123  | employee |

## Tests

```bash
cd frontend && npm test   # Vitest
cd backend  && npm test   # node:test
```

## Project structure

```
frontend/src
  app/         router + providers
  features/    auth, dashboard, employees, departments, attendance, leaves, rbac
  services/    axios client (token refresh), query client
  shared/      small UI components used across pages

backend/
  routes/      auth, employees, departments, attendance, leaves, rbac, dashboard
  middleware/  auth, permission checks, validation, error handling
  utils/       jwt, permission resolution, file data store
  data/        JSON tables (seeded)
```
