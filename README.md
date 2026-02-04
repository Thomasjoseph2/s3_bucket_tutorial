# S3 Media Upload Application

This project is structured as a **Monorepo** containing both the Frontend and Backend.

## Project Structure

```bash
/
├── client/   # Frontend Code (React + Vite) -> Deploy to AWS S3
└── server/   # Backend Code (Node.js + Express) -> Deploy to AWS EC2
```

## 1. Backend Setup (`/server`)
Runs on AWS EC2 (or any Node.js server).
*   **Install:** `cd server && npm install`
*   **Start:** `npm start`
*   **Environment:** Needs `.env` file with AWS credentials and `ALLOWED_ORIGINS`.

## 2. Frontend Setup (`/client`)
Hosted on AWS S3 (Static Website Hosting).
*   **Install:** `cd client && npm install`
*   **Local Dev:** `npm run dev`
*   **Deploy Build:** `npm run build` -> Upload `dist` folder to S3.

## Git Workflow for Deployment
1.  **Repository:** Keep everything in one Git repository.
2.  **EC2 (Backend):** 
    *   Clone the repo.
    *   `cd server`
    *   Use **PM2** to keep `server.js` running.
3.  **S3 (Frontend):**
    *   Run build locally (or in CI/CD).
    *   Sync the `/dist` folder to your S3 bucket.
