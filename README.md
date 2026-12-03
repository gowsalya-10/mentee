# MenteeDesk

Assignment, subject and deadline tracker for students. React + Vite frontend.

## Run it

```bash
npm install
npm run dev        # frontend: http://localhost:5173, API: http://localhost:3001
npm run build      # production build in /dist
```

The API uses MongoDB. Set `MONGODB_URI` to a MongoDB Atlas or local connection string:

```bash
MONGODB_URI=mongodb://127.0.0.1:27017/menteedesk npm run dev
```

If `MONGODB_URI` is omitted, the API defaults to `mongodb://127.0.0.1:27017/menteedesk`.

On the login page, **Explore with a demo account** loads sample subjects and assignments.

## What's included

| Module | Where |
| --- | --- |
| 1. Login / sign up, protected routes, forgot password, edit profile | `pages/Login.jsx`, `Signup.jsx`, `ForgotPassword.jsx`, `Settings.jsx` |
| 2. Dashboard (summary cards, today, due soon, chart, mini calendar) | `pages/Dashboard.jsx` |
| 3. Subjects (CRUD, colour tag, subject page with its assignments) | `pages/Subjects.jsx`, `SubjectDetail.jsx` |
| 4. Assignments (CRUD, status, search, filter, sort) | `pages/Assignments.jsx` |
| 5. Deadlines (calendar + timeline, overdue, countdown, reminders bell) | `pages/Deadlines.jsx`, `components/NotificationBell.jsx` |
| 6. Submissions (date, on time / late, link, notes) | `pages/Submissions.jsx` |
| 7. Settings (dark mode, reminders, default view) | `pages/Settings.jsx` |

## Connecting your backend

All data goes through **`src/lib/api.js`**, which currently stores everything in the browser's
`localStorage` so the app works with no server. Every function is async and mirrors a REST call:

| Function | Replace with |
| --- | --- |
| `auth.register` / `auth.login` | `POST /api/auth/register`, `POST /api/auth/login` (store the JWT, send it as `Authorization: Bearer …`) |
| `auth.me` / `auth.updateProfile` | `GET` / `PATCH /api/auth/me` |
| `subjects.list/create/update/remove` | `/api/subjects` (CRUD) |
| `assignments.list/create/update/remove` | `/api/assignments` (CRUD, filters) |
| `settings.get/save` | `/api/settings` |

Swap the bodies for `fetch` calls and the rest of the app needs no changes.
Overdue is derived on the client from the due date and status, so the backend only stores
`Pending | In Progress | Submitted`.

> Passwords in the mock layer are only hashed so they aren't kept as plain text in the browser.
> Your real backend must hash with bcrypt and issue a real JWT.

## Structure

```
src/
  lib/          api.js (mock backend), dates, assignment helpers
  context/      Auth, Data, Theme, Toast
  components/   Layout, Calendar, Charts, forms, badges, modals
  pages/        one file per screen
  index.css     all styles, light + dark tokens
```
