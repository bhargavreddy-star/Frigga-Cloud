# TrackFlow — MERN Stack Job Application Tracker

## 1. Project Title & Overview

**TrackFlow** is a full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** web application built for the Frigga Cloud Labs technical assessment. It gives job seekers a clean, responsive SaaS workspace to log job applications, update hiring stages (`Applied`, `Assessment`, `Interview`, `Selected`, `Rejected`), track interview notes, and monitor real-time pipeline analytics.

---

## 2. Problem Statement

Job seekers applying to multiple companies across job boards, referrals, and campus drives often rely on ad-hoc spreadsheets or scattered notes. As the number of applications grows, it becomes difficult to remember when an application was submitted, track pending online assessments or interviews, review job descriptions before calls, and see overall conversion progress across stages.

TrackFlow addresses this with:
- A single, user-authenticated repository for every job application.
- Visual dashboard metrics and charts across all hiring stages and job types.
- Fast search, filtering, sorting, and quick status updates backed by MongoDB Atlas.

---

## 3. Key Features

### Authentication & Data Isolation
- User registration and login with `bcryptjs` password hashing.
- Stateless JWT authentication (`Authorization: Bearer <token>`).
- Protected frontend routes (`ProtectedRoute`) and Express middleware (`protect`).
- Automatic session validation via `GET /api/auth/me` and clean logout.
- Strict per-user ownership checks ensuring users cannot read, edit, or delete another user's records.

### Dashboard & Analytics
- Summary KPI cards for **Total**, **Applied**, **Assessment**, **Interview**, **Selected**, and **Rejected** applications.
- **Pipeline Breakdown** bar chart and **Monthly Applications** trend visualization.
- **Status Distribution** SVG donut chart and **Job Type** breakdown (`Full-time`, `Internship`, `Remote`).
- **Recent Applications** table with one-click detail modal and quick status updates.
- One-click **Load Sample Data** option in empty states for instant demonstration.

### Job Application Management
- Full CRUD workflow: Create, View (detail modal & dedicated detail page), Edit, Quick Status Update, and Delete (with confirmation modal).
- Captures Company Name, Job Role, Job Description, Location, Job Type, Application Date, Status, Salary/Package, Job Posting URL, and Personal Notes.
- Case-insensitive search by company name or role, filtering by status and job type, and sorting by date (`newest`, `oldest`) or company name.
- Meaningful empty states, inline validation, loading spinners, and toast notifications.

---

## 4. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React.js (Vite), JavaScript (ES6+), CSS3, React Router DOM, Axios, Lucide React |
| **Backend** | Node.js, Express.js, Mongoose, `jsonwebtoken`, `bcryptjs`, `express-validator`, `cors`, `dotenv` |
| **Database** | MongoDB Atlas |
| **Testing & API Tools** | Postman (`postman/Job_Application_Tracker.postman_collection.json`), Manual browser testing |

---

## 5. Application Architecture

TrackFlow uses a decoupled client-server REST architecture:

1. **Backend (`server/`)**:
   - `server.js` validates required startup config (`MONGO_URI`, `JWT_SECRET`), configures CORS and JSON parsing, mounts `/api/auth` and `/api/applications`, and attaches centralized `notFound` and `errorHandler` middleware.
   - `config/db.js` establishes the Mongoose connection to MongoDB Atlas with explicit diagnostic handling if credentials are missing or invalid.
   - `models/User.js` enforces email uniqueness, hashes passwords in a pre-save hook, and exposes `matchPassword()`.
   - `models/Application.js` stores a `user` `ObjectId` reference and compound indexes (`{ user: 1, applicationDate: -1 }`, `{ user: 1, status: 1 }`, `{ user: 1, jobType: 1 }`).
   - `middleware/authMiddleware.js` verifies Bearer JWTs and attaches `req.user`.
   - `middleware/errorMiddleware.js` normalizes `express-validator` failures (`400`), malformed JSON (`400`), invalid ObjectIds (`400`), duplicate keys (`409`), and Mongoose validation errors (`400`).

2. **Frontend (`client/`)**:
   - `services/api.js` creates an Axios instance targeting `/api` (proxied to `http://127.0.0.1:5000` by Vite in development) or `VITE_API_URL`, injects Bearer tokens, and dispatches an `auth:unauthorized` event on `401` responses.
   - `context/AuthContext.jsx` persists session state and verifies stored tokens on mount.
   - `context/ToastContext.jsx` displays global success/error notifications.
   - Responsive SaaS shell (`Sidebar`, `Navbar`, desktop table, and mobile card view).

---

## 6. Complete Project Structure

```text
Frigga-Cloud/
├── client/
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
│   │   │   ├── dateUtils.js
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
├── README.md
└── TESTING.md
```

---

## 7. Application Screenshots

### Login & Registration Page

![Login](https://github.com/user-attachments/assets/6423a79e-c3c7-4486-9eec-c3c6d6253b3e)

![Registration](https://github.com/user-attachments/assets/807d79dc-2987-42ca-a09a-1756cae73018)

### Dashboard Overview & Charts

![Dashboard](https://github.com/user-attachments/assets/388fcc10-01b1-4037-bc4a-6574916bf50d)

### Applications List, Search & Filters

![Applications](https://github.com/user-attachments/assets/ed97f522-3ea3-420d-819d-a4cb9a020b0b)

### Add / Edit Application Form

![Application Form](https://github.com/user-attachments/assets/a67b3023-d485-48c0-b428-183e6f5a130b)

### Application Detail Modal & Delete Confirmation

![Application Details](https://github.com/user-attachments/assets/fb65cb5f-eee2-41bc-8dca-cdf022196d6e)

---

## 8. Installation Instructions

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- A **MongoDB Atlas** cluster (or local MongoDB instance)

### Setup Steps
1. Clone the repository and enter the project directory:
   ```bash
   git clone https://github.com/bhargavreddy-star/Frigga-Cloud.git
   cd Frigga-Cloud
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

## 8. Environment Configuration

### Backend (`server/.env`)
Create `server/.env` from `server/.env.example`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/job_application_tracker?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=replace_with_a_strong_random_jwt_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> **Security Note:** Never commit `.env` files or hardcode database passwords or JWT secrets. `.gitignore` excludes all `.env` files.

### Frontend (`client/.env` — Optional)
In local development, Vite proxies `/api` requests to `http://127.0.0.1:5000`. To point at a separate deployed backend URL, copy `client/.env.example` to `client/.env` and set:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 9. Running Backend & Frontend

Open two separate terminals from the repository root:

**Backend Execution (`http://localhost:5000`)**
```bash
cd server
npm run dev
```
*(Optional: After registering a user, you can seed sample records via CLI with `npm run seed -- your-email@example.com` or click **Load Sample Data** in the UI.)*

**Frontend Execution (`http://localhost:5173`)**
```bash
cd client
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`) in your browser.

---

## 10. API Documentation

Base URL: `http://localhost:5000/api`

### Health Check
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns API status and timestamp |

### Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user (`name`, `email`, `password`), returns `201` with JWT and user |
| `POST` | `/api/auth/login` | Public | Authenticate user (`email`, `password`), returns `200` with JWT and user |
| `GET` | `/api/auth/me` | Private | Return currently authenticated user profile |

### Job Applications (Requires `Authorization: Bearer <token>`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/applications` | Private | List logged-in user's applications (`?search=&status=&jobType=&sort=newest\|oldest\|company`) |
| `POST` | `/api/applications` | Private | Create a new job application (`201`) |
| `GET` | `/api/applications/stats` | Private | Return total count, status counts, job type counts, last 6 months trend, and 5 recent applications |
| `GET` | `/api/applications/:id` | Private | Fetch a single owned application (`403` if owned by another user, `404` if missing) |
| `PUT` | `/api/applications/:id` | Private | Update an owned application (`200`) |
| `DELETE` | `/api/applications/:id` | Private | Delete an owned application (`200`) |

---

## 11. Testing Instructions

See [TESTING.md](TESTING.md) for the complete 15-scenario test matrix, observed startup checks, and Postman/browser verification steps.

---

## 12. Screenshots

No screenshot image files are committed to the repository yet. To include visual verification before submission, start the frontend and backend servers, capture screenshots of the following screens, save them under `docs/screenshots/`, and embed them here with repository-relative Markdown paths:

| Screen | Suggested File | Description |
| :--- | :--- | :--- |
| Login / Register | `docs/screenshots/login.png` | Authentication screen with validation and branding panel |
| Dashboard | `docs/screenshots/dashboard.png` | KPI cards, Pipeline Breakdown, Status Donut chart, Monthly Trend, and Recent Applications |
| Applications List | `docs/screenshots/applications.png` | Search bar, status/type/date filters, and applications table |
| Add / Edit Form | `docs/screenshots/add-application.png` | Job application form with validation and status selector |
| Detail Modal | `docs/screenshots/detail-modal.png` | Application Detail modal with Quick Status Update and external link |

---

## 13. Known Limitations

- **External Database Dependency**: Requires valid MongoDB Atlas (or local MongoDB) credentials in `server/.env` before the API server will start.
- **Browser Token Storage**: JWTs are stored in `localStorage` for demonstration simplicity; production deployments handling sensitive PII should consider `httpOnly` secure cookies and refresh-token rotation.
- **No Automated Test Runner**: Verification uses Postman (`postman/Job_Application_Tracker.postman_collection.json`) and manual browser testing rather than an automated Jest/Supertest/Playwright suite.
- **Text-Only Job Records**: Supports job posting URLs, descriptions, and notes without binary resume/cover-letter file uploads.

---

## 14. Code0 AI Development Experience

> **Note:** Complete each of the five templates below with genuine interactions performed using the [Code0 VS Code Extension](https://marketplace.visualstudio.com/items?itemName=frigga.code0). Do not submit placeholder text or fabricated interactions.

### Activity 1: Backend API development
- **Task performed:** `[Describe the specific backend route or controller task worked on with Code0]`
- **Actual Code0 prompt:** `[Paste the exact prompt entered into Code0]`
- **Code0 assistance:** `[Summarize the code/guidance Code0 provided]`
- **Independent verification:** `[Describe how you tested the endpoint in Postman or browser]`
- **Final outcome:** `[State what was kept, adjusted, or fixed]`

### Activity 2: MongoDB schema development
- **Task performed:** `[Describe the Mongoose schema, index, or model validation task worked on with Code0]`
- **Actual Code0 prompt:** `[Paste the exact prompt entered into Code0]`
- **Code0 assistance:** `[Summarize the schema/index suggestions Code0 provided]`
- **Independent verification:** `[Describe how you verified indexes, validation, or MongoDB Atlas persistence]`
- **Final outcome:** `[State what was kept, adjusted, or fixed]`

### Activity 3: Frontend component development
- **Task performed:** `[Describe the React component, state, or UI task worked on with Code0]`
- **Actual Code0 prompt:** `[Paste the exact prompt entered into Code0]`
- **Code0 assistance:** `[Summarize the component/UI suggestions Code0 provided]`
- **Independent verification:** `[Describe how you tested the component across desktop/mobile viewports]`
- **Final outcome:** `[State what was kept, adjusted, or fixed]`

### Activity 4: Bug identification and debugging
- **Task performed:** `[Describe the bug or runtime issue investigated with Code0]`
- **Actual Code0 prompt:** `[Paste the exact prompt entered into Code0]`
- **Code0 assistance:** `[Summarize the root-cause analysis or fix Code0 suggested]`
- **Independent verification:** `[Describe how you reproduced the bug and confirmed the fix]`
- **Final outcome:** `[State the final resolution]`

### Activity 5: Validation and error handling
- **Task performed:** `[Describe the input validation, auth, or error-handling task worked on with Code0]`
- **Actual Code0 prompt:** `[Paste the exact prompt entered into Code0]`
- **Code0 assistance:** `[Summarize the validation/error-handling recommendations Code0 provided]`
- **Independent verification:** `[Describe how you tested invalid inputs, 400/401/403/409 status codes, and UI error states]`
- **Final outcome:** `[State what was kept, adjusted, or fixed]`
