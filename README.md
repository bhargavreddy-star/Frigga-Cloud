# TrackFlow — MERN Stack Job Application Tracker

A full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** web application built to help job seekers organize, track, and analyze their job applications, assessments, technical interviews, and selections in one secure SaaS-style workspace.

---

## 1. Project Description

TrackFlow replaces ad-hoc spreadsheets and sticky notes with a structured, responsive pipeline for managing job searches. Each user registers an isolated account protected by JWT authentication and can log job opportunities, monitor progress across hiring stages (`Applied`, `Assessment`, `Interview`, `Selected`, `Rejected`), filter and search records, and review real-time pipeline analytics on an interactive dashboard.

---

## 2. Problem Statement

Active job seekers frequently apply across dozens of companies, job boards, and hiring stages simultaneously. Tracking application dates, job descriptions, technical assessment deadlines, interview notes, and compensation expectations in scattered spreadsheets quickly leads to missed follow-ups, duplicated applications, and poor visibility into conversion rates across stages.

TrackFlow solves this by providing:
- A centralized, searchable repository of all job applications.
- Visual pipeline metrics showing exactly how many roles are in each stage.
- User-scoped, persistent cloud storage backed by MongoDB Atlas and RESTful APIs.

---

## 3. Features

### Authentication & Security
- User registration and login with `bcryptjs` password hashing.
- Stateless JWT-based authentication (`Authorization: Bearer <token>`).
- Protected frontend routes (`ProtectedRoute`) and backend middleware (`protect`).
- Automatic session verification via `GET /api/auth/me` and clean logout.
- Strict user ownership enforcement so users can only view, edit, or delete their own applications.

### Dashboard & Analytics
- Summary KPI cards for **Total**, **Applied**, **Assessment**, **Interview**, **Selected**, and **Rejected** applications.
- **Pipeline Breakdown** bar chart and **Monthly Applications** trend visualization.
- **Status Distribution** SVG donut chart and **Job Type** breakdown (`Full-time`, `Internship`, `Remote`).
- **Recent Applications** table with quick detail inspection.

### Job Application Management
- Full CRUD workflow: Create, Read (list & detail modal/page), Update, and Delete (with confirmation modal).
- Tracks Company Name, Job Role, Job Description, Location, Job Type, Application Date, Status, Salary/Package, Job Posting URL, and Personal Notes.
- Search by company name or job role, filter by status and job type, and sort by application date or company name.
- Meaningful empty states when no records exist or when active filters return zero matches.
- Toast notifications, inline form validation, and loading indicators.

---

## 4. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js (Vite), JavaScript (ES6+), CSS3, React Router DOM, Axios, Lucide React |
| **Backend** | Node.js, Express.js, Mongoose, JSON Web Token (`jsonwebtoken`), `bcryptjs`, `express-validator`, `cors`, `dotenv` |
| **Database** | MongoDB Atlas |
| **API & Manual Testing** | Postman (`postman/Job_Application_Tracker.postman_collection.json`), Browser workflow testing |

---

## 5. Architecture Explanation

The project uses a decoupled client-server architecture:

1. **Backend (`server/`)**:
   - Exposes RESTful JSON endpoints under `/api/auth` and `/api/applications`.
   - `config/db.js` connects Mongoose to MongoDB Atlas using `MONGO_URI`.
   - `models/User.js` hashes passwords on save via a Mongoose pre-save hook and exposes `matchPassword()`.
   - `models/Application.js` links every application to a `User` via `ObjectId` reference and defines compound indexes (`{ user: 1, applicationDate: -1 }`, `{ user: 1, status: 1 }`, `{ user: 1, jobType: 1 }`).
   - `middleware/authMiddleware.js` verifies JWTs and attaches `req.user`.
   - `middleware/errorMiddleware.js` provides `validateRequest`, `notFound`, and centralized `errorHandler` for Mongoose `CastError`, `ValidationError`, duplicate keys (`11000`), and auth errors.

2. **Frontend (`client/`)**:
   - Built with Vite + React 18 and React Router DOM v7.
   - `services/api.js` configures an Axios instance pointing to `/api` (proxied to `http://localhost:5000` by Vite in development) or `VITE_API_URL`, automatically injecting Bearer tokens and handling `401` responses.
   - `context/AuthContext.jsx` manages authentication state and token persistence.
   - `context/ToastContext.jsx` provides global success and error notifications.
   - Responsive SaaS layout (`Sidebar`, `Navbar`, desktop table, and mobile card layout).

---

## 6. Project Folder Structure

```text
frigga cloud/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ApplicationDetailModal.jsx
│   │   │   ├── ApplicationForm.jsx
│   │   │   ├── ApplicationTable.jsx
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   └── ToastContainer.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   └── ToastContext.jsx
│   │   ├── pages/
│   │   │   ├── AddApplication.jsx
│   │   │   ├── ApplicationDetail.jsx
│   │   │   ├── Applications.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── EditApplication.jsx
│   │   │   ├── Login.jsx
│   │   │   └── Register.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   └── sampleApplications.js
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── postman/
│   └── Job_Application_Tracker.postman_collection.json
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── applicationController.js
│   │   └── authController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── Application.js
│   │   └── User.js
│   ├── routes/
│   │   ├── applicationRoutes.js
│   │   └── authRoutes.js
│   ├── utils/
│   │   ├── generateToken.js
│   │   ├── helpers.js
│   │   └── seedData.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## 7. Application Screenshots

- **Login & Registration Page**: `!<img width="1919" height="1079" alt="image" src="https://github.com/user-attachments/assets/6423a79e-c3c7-4486-9eec-c3c6d6253b3e" />   <img width="1916" height="1059" alt="image" src="https://github.com/user-attachments/assets/807d79dc-2987-42ca-a09a-1756cae73018" />`
- - **Dashboard Overview & Charts**: `!<img width="1919" height="1079" alt="image" src="https://github.com/user-attachments/assets/388fcc10-01b1-4037-bc4a-6574916bf50d" />`
- **Applications List, Search & Filters**: `!<img width="1918" height="1074" alt="image" src="https://github.com/user-attachments/assets/ed97f522-3ea3-420d-819d-a4cb9a020b0b" />`
- **Add / Edit Application Form**: `!<img width="1919" height="1079" alt="image" src="https://github.com/user-attachments/assets/a67b3023-d485-48c0-b428-183e6f5a130b" />`
- **Application Detail Modal & Delete Confirmation**: `!<img width="1919" height="1079" alt="image" src="https://github.com/user-attachments/assets/fb65cb5f-eee2-41bc-8dca-cdf022196d6e" />`

---

## 8. Installation Instructions

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- A **MongoDB Atlas** account and cluster (or local MongoDB URI)

### Install Dependencies

1. Clone or open the repository root:
   ```bash
   cd "c:\Mine\Projects\frigga cloud"
   ```
2. Install backend dependencies:
   ```bash
   cd server
   npm install
   ```
3. Install frontend dependencies:
   ```bash
   cd ../client
   npm install
   ```

---

## 9. Environment Variable Configuration

### Backend (`server/.env`)
Copy `server/.env.example` to `server/.env` and fill in your credentials:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/job_application_tracker?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=replace_with_a_strong_random_jwt_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> **Note:** Never commit `.env` files or hardcode database passwords or JWT secrets.

### Frontend (`client/.env` — Optional)
In development, Vite proxies `/api` requests to `http://localhost:5000`. If deploying separately or running on a different backend host, copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 10. How to Run Frontend and Backend

Open two separate terminals:

**Terminal 1 — Start the Backend API Server (`http://localhost:5000`)**
```bash
cd server
npm run dev
```

**Terminal 2 — Start the Frontend Vite Server (`http://localhost:5173`)**
```bash
cd client
npm run dev
```

Then open `http://localhost:5173` in your browser.

---

## 11. API Endpoint Documentation

Base URL: `http://localhost:5000/api`

### Health Check
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Verifies API server availability |

### Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT |
| `GET` | `/api/auth/me` | Private | Fetch currently authenticated user profile |

### Job Applications (Requires `Authorization: Bearer <token>`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/applications` | Private | List user's applications (`?search=&status=&jobType=&sort=newest\|oldest\|company`) |
| `POST` | `/api/applications` | Private | Create a new job application |
| `GET` | `/api/applications/stats` | Private | Retrieve dashboard status counts, job type counts, monthly trend, and 5 recent applications |
| `GET` | `/api/applications/:id` | Private | Get a single owned application by ID |
| `PUT` | `/api/applications/:id` | Private | Update an owned application by ID |
| `DELETE` | `/api/applications/:id` | Private | Delete an owned application by ID |

---

## 12. Testing Details

Import `postman/Job_Application_Tracker.postman_collection.json` into Postman and verify all 11 core workflows:

1. Register a new user (`POST /api/auth/register`) and verify duplicate email rejection (`409`).
2. Login (`POST /api/auth/login`) and verify invalid credential handling (`401`).
3. Access protected dashboard (`/dashboard`) and confirm unauthenticated redirects to `/login`.
4. Add a new job application (`POST /api/applications`) and test required/URL validations (`400`).
5. View all applications (`GET /api/applications`) and inspect individual application details (`GET /api/applications/:id`).
6. Edit an application (`PUT /api/applications/:id`) and verify updated status/notes persist.
7. Search by company/role, filter by status and job type, and sort by application date.
8. Delete an application via the confirmation modal (`DELETE /api/applications/:id`).
9. Verify dashboard KPI totals, charts, and recent applications update accurately (`GET /api/applications/stats`).
10. Verify cross-user isolation: register a second user and confirm accessing User A's application ID returns `403 Forbidden`.
11. Logout and confirm protected routes and API requests require re-authentication.

---

## 13. Known Limitations

- **MongoDB Atlas Credentials Required**: The backend validates `MONGO_URI` on startup and will exit until valid Atlas credentials are placed in `server/.env`.
- **Single-Page Auth Token Storage**: JWTs are stored in `localStorage` for simplicity in this assessment; production applications handling sensitive PII should consider `httpOnly` cookies and refresh token rotation.
- **No Automated Test Suite Yet**: Verification relies on Postman API testing and manual end-to-end browser workflow testing rather than automated Jest/Supertest/Playwright suites.
- **No File/Resume Attachments**: Application records store URLs, descriptions, and text notes rather than binary PDF resume uploads.

---

## 14. Code0 AI Development Experience

> **Instructions:** Complete the five placeholders below with your actual interactions using the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0) during your development and review workflow. Do not leave fabricated entries.

### Activity 1: `[Insert Task Title, e.g., Backend Schema & Validation Review]`
- **Development task:** `[Describe the specific feature, file, or bug you worked on with Code0]`
- **Actual Code0 prompt used:** `[Paste the exact prompt you entered into Code0]`
- **How Code0 assisted:** `[Summarize the suggestions, code snippets, or explanations Code0 generated]`
- **Independent verification performed:** `[Describe how you tested/verified the output (e.g., Postman request, Mongoose validation check)]`
- **Final outcome:** `[State what was accepted, modified, or rejected in the final codebase]`

### Activity 2: `[Insert Task Title]`
- **Development task:** `[Describe the specific feature, file, or bug you worked on with Code0]`
- **Actual Code0 prompt used:** `[Paste the exact prompt you entered into Code0]`
- **How Code0 assisted:** `[Summarize the suggestions, code snippets, or explanations Code0 generated]`
- **Independent verification performed:** `[Describe how you tested/verified the output]`
- **Final outcome:** `[State what was accepted, modified, or rejected in the final codebase]`

### Activity 3: `[Insert Task Title]`
- **Development task:** `[Describe the specific feature, file, or bug you worked on with Code0]`
- **Actual Code0 prompt used:** `[Paste the exact prompt you entered into Code0]`
- **How Code0 assisted:** `[Summarize the suggestions, code snippets, or explanations Code0 generated]`
- **Independent verification performed:** `[Describe how you tested/verified the output]`
- **Final outcome:** `[State what was accepted, modified, or rejected in the final codebase]`

### Activity 4: `[Insert Task Title]`
- **Development task:** `[Describe the specific feature, file, or bug you worked on with Code0]`
- **Actual Code0 prompt used:** `[Paste the exact prompt you entered into Code0]`
- **How Code0 assisted:** `[Summarize the suggestions, code snippets, or explanations Code0 generated]`
- **Independent verification performed:** `[Describe how you tested/verified the output]`
- **Final outcome:** `[State what was accepted, modified, or rejected in the final codebase]`

### Activity 5: `[Insert Task Title]`
- **Development task:** `[Describe the specific feature, file, or bug you worked on with Code0]`
- **Actual Code0 prompt used:** `[Paste the exact prompt you entered into Code0]`
- **How Code0 assisted:** `[Summarize the suggestions, code snippets, or explanations Code0 generated]`
- **Independent verification performed:** `[Describe how you tested/verified the output]`
- **Final outcome:** `[State what was accepted, modified, or rejected in the final codebase]`
