# Testing Documentation — TrackFlow (Job Application Tracker)

This document records the verification strategy, automated vs. manual test distinction, and workflow test matrix for **TrackFlow**.

---

## 1. Automated vs. Manual Testing Scope

- **Automated Test Suite**: None currently implemented (no Jest, Supertest, or Playwright test runner is configured in `server/package.json` or `client/package.json`).
- **API Collection**: A reusable Postman collection is included at `postman/Job_Application_Tracker.postman_collection.json` covering health check, authentication, CRUD, search/filtering, dashboard statistics, and ownership verification.
- **Manual Workflow Testing**: Performed interactively via the React UI (`http://localhost:5173`) and Postman (`http://localhost:5000/api`) against a live MongoDB Atlas cluster.

---

## 2. Build, Startup & Health Checks

| Check | Method | Expected Result | Observed Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- |
| Backend dependency install | Manual CLI (`cd server && npm install`) | Dependencies install cleanly | `added 136 packages, and audited 137 packages` (verified in `server/node_modules`) | **Pass** |
| Missing `MONGO_URI` handling | Manual CLI (`npm run dev` without `.env`) | Process exits with clear diagnostic error | `Database configuration error: MONGO_URI is missing or still contains placeholder values.` | **Pass (Pre-Audit Run)** |
| Invalid Atlas credentials handling | Manual CLI (`npm run dev` with placeholder password) | Process logs auth failure and exits | `MongoDB connection error: bad auth : authentication failed` | **Pass (Pre-Audit Run)** |
| Valid MongoDB Atlas connection & backend startup | Manual CLI (`npm run dev` with valid `.env`) | Express boots on port 5000 and connects to Atlas | `Server running in development mode on port 5000` and `MongoDB connected: ac-fhmfsof-shard-00-00.3kiqycx.mongodb.net` | **Pass (Pre-Audit Run; re-run recommended after final edits)** |
| Frontend Vite dev server startup | Manual CLI (`cd client && npm run dev`) | Vite serves React app locally | `VITE v6.4.6 ready` serving on `localhost:5173` / `5174` | **Pass (Pre-Audit Run; re-run recommended after final edits)** |
| Frontend production build | Manual CLI (`cd client && npm run build`) | Vite bundles production assets to `client/dist/` with zero errors | Not yet executed (`client/dist/` not present) | **Pending Manual Execution** |
| Backend health endpoint | Browser / Postman (`GET http://localhost:5000/api/health`) | Returns `200 OK` with `{"status": "ok", ...}` | Not yet executed in this session | **Pending Manual Execution** |

---

## 3. End-to-End Workflow Test Matrix (15 Core Scenarios)

> **Note:** Scenarios 1–14 below are structured **manual test cases** to execute and record after final code edits. Only results directly observed during execution should be marked `Pass`.

| # | Test Case | Type | Expected Result | Actual Result | Status |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | **New user registration** (`POST /api/auth/register` & `/register` UI) | Manual | Creates user with hashed password, returns `201` + JWT + user object, redirects to `/dashboard`. Duplicate email returns `409`. | *Record observed result during manual browser/Postman run* | **Pending Manual Execution** |
| 2 | **Login with valid credentials** (`POST /api/auth/login` & `/login` UI) | Manual | Verifies bcrypt password hash, returns `200` + JWT, persists session, navigates to `/dashboard`. | *Record observed result during manual browser/Postman run* | **Pending Manual Execution** |
| 3 | **Login with incorrect credentials** | Manual | Returns `401 Unauthorized` with `"Invalid email or password."`; UI shows alert banner without navigating. | *Record observed result during manual browser/Postman run* | **Pending Manual Execution** |
| 4 | **Access dashboard after login** (`/dashboard` & `GET /api/auth/me`) | Manual | Unauthenticated visits redirect to `/login`; authenticated visits render KPI cards, charts, and Recent Applications. | *Record observed result during manual browser/Postman run* | **Pending Manual Execution** |
| 5 | **Add job application** (`POST /api/applications` & `/applications/new`) | Manual | Validates required fields (`companyName`, `jobRole`), saves record linked to `req.user._id`, returns `201`, shows success toast. | *Record observed result during manual browser/Postman run* | **Pending Manual Execution** |
| 6 | **View job applications** (`GET /api/applications` & `GET /api/applications/:id`) | Manual | Lists only logged-in user's applications; detail modal (`Eye` icon) and `/applications/:id` show full fields and external link. | *Record observed result during manual browser/Postman run* | **Pending Manual Execution** |
| 7 | **Edit job application** (`PUT /api/applications/:id` & `/applications/:id/edit` + Quick Status Update) | Manual | Updates fields or status, persists to MongoDB Atlas, returns `200`, refreshes UI and shows success toast. | *Record observed result during manual browser/Postman run* | **Pending Manual Execution** |
| 8 | **Delete job application** (`DELETE /api/applications/:id`) | Manual | Opens `ConfirmModal`; confirming deletes record (`200`), removes row from table, and shows success toast. | *Record observed result during manual browser/Postman run* | **Pending Manual Execution** |
| 9 | **Search applications** (`GET /api/applications?search=...`) | Manual | Case-insensitive regex search matches `companyName` or `jobRole`; unmatched query shows `"No matching applications found"` empty state. | *Record observed result during manual browser/Postman run* | **Pending Manual Execution** |
| 10 | **Filter by status** (`GET /api/applications?status=...`) | Manual | Filters list by `Applied`, `Assessment`, `Interview`, `Selected`, or `Rejected`; `Reset` button restores full list. | *Record observed result during manual browser/Postman run* | **Pending Manual Execution** |
| 11 | **Verify dashboard statistics** (`GET /api/applications/stats`) | Manual | Total, per-status KPI counts, Pipeline Breakdown percentages, Donut chart, Job Type counts, and Monthly Trend match stored DB records. | *Record observed result during manual browser/Postman run* | **Pending Manual Execution** |
| 12 | **Verify cross-user data isolation** | Manual | User B attempting `GET`/`PUT`/`DELETE /api/applications/:userAAppId` receives `403 Forbidden`; User B's list/stats exclude User A's data. | *Record observed result during manual browser/Postman run* | **Pending Manual Execution** |
| 13 | **Logout** | Manual | Clicking **Sign Out** clears `token` and `user` from `localStorage`, redirects to `/login`, and blocks `/dashboard` until re-login. | *Record observed result during manual browser/Postman run* | **Pending Manual Execution** |
| 14 | **Handle invalid inputs** | Manual | Short password (`< 6`), invalid email, empty `companyName`, invalid URL (without `http(s)://`), malformed JSON, or invalid MongoDB ObjectId returns `400 Bad Request` with clear error message. | *Record observed result during manual browser/Postman run* | **Pending Manual Execution** |
| 15 | **Handle database connection failure** | Manual (Observed) | Missing/invalid `MONGO_URI` logs clear error in `config/db.js` and terminates cleanly without crashing unhandled. | Observed both missing-URI exit and `bad auth : authentication failed` diagnostic exit prior to valid `.env` setup. | **Pass** |

---

## 4. How to Execute Tests Locally

### A. Postman API Verification
1. Start the backend server (`cd server && npm run dev`).
2. Import `postman/Job_Application_Tracker.postman_collection.json` into Postman.
3. Run **Auth - Register User** or **Auth - Login User**, copy the returned JWT into the collection `token` variable.
4. Execute **Applications - Create**, copy `_id` into `applicationId`, and run **List & Filter**, **Dashboard Stats**, **Get By ID**, **Update**, and **Delete**.
5. Register a second user, set `token` to User B's token, and confirm calling `GET /api/applications/{{applicationId}}` returns `403 Forbidden`.

### B. Browser End-to-End Verification
1. Start both backend (`server/`) and frontend (`client/`).
2. Open `http://localhost:5173` (or the port shown by Vite).
3. Walk through Scenarios 1–14 above and update the **Actual Result** and **Status** columns in this file before final submission.
