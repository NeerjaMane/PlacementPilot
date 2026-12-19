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
