# PlacementPilot

PlacementPilot is a student placement and job application tracker. It brings student profiles, job applications, eligibility checks, interview preparation, and placement progress into one web app.

## What’s included

- Student registration and sign-in with password hashing and a protected session cookie.
- Academic profile editing for college, degree, branch, graduation year, CGPA, backlogs, and skills.
- Searchable placement opportunities and an application tracker with status and notes.
- Eligibility checks that explain which listed requirements match the student profile and which details are missing.
- Interview preparation tasks with categories, due dates, notes, completion, and optional links to tracked applications.
- A dashboard with application stages, offers, interview prep progress, recent applications, and upcoming deadlines.

## Technology

- React, React Router, and Vite for the browser app.
- Node.js and Express for the API.
- MongoDB and Mongoose for data storage.
- JavaScript across client and server; Axios connects the browser to the API.

## Application Architecture
PlacementPilot follows a client-server architecture using the MERN stack.

- **Frontend:** React provides the user interface, React Router manages navigation, and Axios handles API communication.
- **Backend:** Express and Node.js handle HTTP requests, authentication, validation, and application business logic.
- **Database:** MongoDB stores student accounts, academic profiles, opportunities, applications, and interview preparation tasks.
- **Authentication:** JWT-based authentication and bcrypt password hashing protect student accounts.

### Request Flow

React Frontend → Axios API Client → Express Routes → Controllers → Services → Mongoose Models → MongoDB

The backend returns the response through the API to the React frontend.

## Run it locally

1. Install Node.js 20 or later and start MongoDB locally, or create a MongoDB Atlas connection string.
2. Copy `.env.example` to `.env` in this project’s root folder. Set `MONGODB_URI` and replace `JWT_SECRET` with a random value of at least 32 characters.
3. From the project root, run `npm install` once.
4. Add sample job opportunities with `npm run seed:opportunities --workspace server`.
5. Start both apps with `npm run dev`.
6. Open `http://localhost:5173`. The API health check is at `http://localhost:5000/api/health`.

The Vite development server forwards browser requests under `/api` to Express. The server reads the root `.env` file. Keep real credentials in `.env`; commit only `.env.example`.

## Project layout

```text
client/
  src/
    app/           # Router and sign-in session state
    *.jsx          # Profile, opportunities, applications, prep, and dashboard screens
    api.js         # Shared Axios client
    styles.css
server/
  src/
    config/        # Environment and MongoDB connection
    controllers/   # HTTP request and response handling
    middleware/    # Authentication, validation, and origin checks
    models/        # Mongoose data models
    routes/        # Versioned API routes
    services/      # Database workflows and business rules
    validators/    # Zod request schemas
```
## Screenshots
### Dashboard
<img width="1617" height="955" alt="Screenshot 2026-12-19 224953" src="https://github.com/user-attachments/assets/d95e79fe-45e3-42eb-ba41-1b3cca5891a6" />
<img width="1622" height="961" alt="Screenshot 2026-12-19 225008" src="https://github.com/user-attachments/assets/34b08f71-8720-43a1-87d0-ddf143be262d" />
<img width="1527" height="937" alt="image" src="https://github.com/user-attachments/assets/9ed113ba-6baf-4291-8e01-d60111fe7332" />

### Student Profile
<img width="1621" height="955" alt="Screenshot 2026-12-19 225031" src="https://github.com/user-attachments/assets/62837c0e-2554-495e-9168-fdf5a578889e" />
<img width="1612" height="887" alt="Screenshot 2026-12-19 225038" src="https://github.com/user-attachments/assets/11cd0716-5be2-4d2f-8f91-ce752dccdb6e" />

### Opportunities
<img width="1626" height="951" alt="Screenshot 2026-12-19 225051" src="https://github.com/user-attachments/assets/1806ea62-8ef5-48be-be52-bbe78c7cafac" />
<img width="1583" height="912" alt="Screenshot 2026-12-19 225103" src="https://github.com/user-attachments/assets/49890064-1f01-4a2c-a47f-21fe89d53713" />

### Application Tracker
<img width="1608" height="940" alt="Screenshot 2026-12-19 225119" src="https://github.com/user-attachments/assets/63954775-13ef-4d0e-aa9f-1f56a924233b" />

### Interview Preparation
<img width="1527" height="937" alt="Screenshot 2026-12-19 225129" src="https://github.com/user-attachments/assets/b6e2c741-a306-4152-8f53-5cf4933f3a03" />


## Main API routes

All `/api/v1` data routes require a signed-in student unless noted. Changes that write data also check the browser origin.

| Route | Purpose |
| --- | --- |
| `POST /api/v1/auth/register` | Create a student account |
| `POST /api/v1/auth/login` / `logout` | Start or end a session |
| `GET` / `PUT /api/v1/profile` | Read or update the student profile |
| `GET /api/v1/opportunities` | Search and filter open opportunities |
| `GET /api/v1/opportunities/:id/eligibility` | Compare profile details with role requirements |
| `GET` / `POST /api/v1/applications` | List tracked applications or add one |
| `PATCH /api/v1/applications/:id` | Update an application status or notes |
| `GET` / `POST /api/v1/interview-prep` | List or add preparation tasks |
| `PATCH` / `DELETE /api/v1/interview-prep/:id` | Update or remove a preparation task |
| `GET /api/v1/dashboard` | Get student-specific placement summaries |

## Manual walkthrough

1. Register a student account and sign in.
2. Add academic details and skills to the profile.
3. Open Opportunities, search or filter the sample roles, and check eligibility. Confirm the result explains unmet requirements or missing profile details.
4. Save an opportunity or mark it applied. Open Applications, change its status, and save a note.
5. Add an interview preparation task with a due date and optional related application. Mark it complete, filter the checklist, and save a note.
6. Open Dashboard and confirm its application counts, stage summary, prep completion, recent applications, and upcoming deadlines reflect your records.
7. For ownership checks, register a second account and confirm it sees only its own profile, applications, and preparation tasks.

## Data and security notes

- The first version uses five collections: `User`, `StudentProfile`, `Opportunity`, `Application`, and `InterviewPrepItem`.
- Student-owned API reads and writes are scoped to the authenticated user. Password hashes are excluded from normal user queries.
- The eligibility checker compares profile data with the requirements provided for an opportunity. Results are guidance based on those saved values; incomplete data is shown explicitly.
- Sample opportunities are fictional learning data. Run the seed command again safely; it adds missing samples without replacing existing records.

## AI-Assisted Development Experience – CodeZero

I used CodeZero with Codex as an AI-assisted development tool during the development of PlacementPilot.

CodeZero helped accelerate development, organize implementation tasks, and review the project structure. I reviewed the generated implementation and tested the application locally.

### Specific CodeZero Activities

1. **Project Planning and Architecture:** Used CodeZero to prepare and review the implementation plan for the MERN application, including the frontend, backend, MVC structure, and database organization.

2. **Project Scaffolding:** Used Codex through CodeZero to establish the React + Vite frontend, Express backend, environment configuration, shared API client, and initial health-check endpoint.

3. **Feature Implementation:** Used AI-assisted development to implement the main application modules, including authentication, student profiles, job applications, eligibility checking, interview preparation, and dashboard functionality.

4. **Code Review and Configuration Inspection:** Used CodeZero to inspect project configuration, environment requirements, API routes, and authentication-related implementation.

5. **Project Readiness Verification:** Used AI-assisted inspection to review the project structure, dependencies, Git status, and local execution requirements.

### Key Learnings

- Learned how AI-assisted development can accelerate full-stack application development.
- Understood the importance of reviewing generated code instead of blindly accepting it.
- Practised debugging configuration and environment-related issues.
- Verified application functionality through local testing.
- Gained experience working with an AI coding agent as part of a software development workflow.

## Project Demo
https://drive.google.com/drive/u/0/folders/1iqMouNn_gp_DduPKxdjcuc-uL7S3mGpM
