# RealEstatePro
A full-stack real estate portfolio application. Browse buy/rent properties, filter and paginate, sign in, save favorites and send inquiries. Administrators manage inventory and review user/inquiry summaries. The sample listings are fictional and photographs illustrative.

## Quick start (Windows + VS Code)
**Prerequisites:** Node.js 22.12+ or 24 LTS, npm, Git, and an Atlas database connection string with database name. Use Node 24 LTS to match Render.
1. Extract ZIP and open the RealEstatePro folder in VS Code (the folder with package.json and render.yaml).
2. In PowerShell (VS Code Terminal), run:
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\setup.ps1
npm run dev
```
The script prompts for your Atlas URI (masked), creates backend/.env with random JWT secret, installs locked dependencies, tests, builds, seeds 13 sample properties, and prompts for your own new admin credentials. Existing .env and existing sample records are preserved. Use -SkipSeed or -SkipAdmin if desired. Never use real account passwords as demo credentials.
3. Open http://localhost:5173. API on http://localhost:5000/api/health. Stop both with Ctrl+C.
4. Sign up as an ordinary user. For admin use the email/password you supplied. No default admin password is shipped.

If PowerShell scripts are blocked, run the command above with process-only ExecutionPolicy Bypass; do not change machine-wide policy. If the URI is invalid, correct backend/.env (never commit it), then rerun setup. If dev API is on a custom port, update the Vite proxy accordingly. Atlas database passwords with special characters must be URL encoded.
## Commands
| Command | Purpose |
|---|---|
| npm ci | install locked dependencies across both workspaces |
| npm run dev | run both frontend and API |
| npm run build | compile frontend |
| npm start | run Express (serves frontend only in production mode) |
| npm test | run HTTP-level tests with mocked database operations |
| npm run test:db | optional real MongoDB integration test; requires TEST_MONGODB_URI to a test server |
| npm run seed | insert missing fictional demonstration listings |
| npm run admin | create admin from ADMIN_EMAIL and ADMIN_PASSWORD environment variables |
## Architecture
```
RealEstatePro/
  frontend/      React Vite Tailwind SPA, images
  backend/       Express, Mongoose models, routes, validators, scripts, tests
  docs/          architecture, API, data model, deployment, interview prep
  postman/       ready-to-import API collection
  .github/       GitHub Actions build/test workflow
  render.yaml    Render Blueprint, one Node service
  setup.ps1      automated Windows setup
  package.json   npm workspace scripts
  package-lock.json
```
Development uses Vite dev proxy. Production serves the SPA and APIs from the same Express service. MongoDB Atlas is external. Read docs/DEPLOYMENT.md for GitHub and Render steps. Run setup against the same Atlas database used by Render before deploying if you want demo data and admin.
## Security considerations
HTTP-only JWT cookie, bcrypt password hashing, DB role checks, Zod, Helmet, origin checks, rate limiting, JSON body size limits, MongoDB indexes and safe search regex. Explicit bearer login is intended for Postman. Keep secrets out of Git. This is an internship-ready demo, not a certified production platform: no email verification/password resets, token revocation, external notification, or production load testing. User listings are maintained by admin. Review access policies, privacy, backups, logs, image rights and dependency updates before real-world use.
## Test and documentation
Import postman/RealEstatePro.postman_collection.json; set baseUrl and credentials as described inside. See docs/API_DOCUMENTATION.md, DATABASE_DESIGN.md, ARCHITECTURE.md, TEST_REPORT.md, INTERVIEW_QUESTIONS.md and IMAGE_CREDITS.md.

## Screenshots (actual local production test)
See [homepage](docs/screenshots/homepage.png), [property listing](docs/screenshots/properties.png), [property details](docs/screenshots/details.png), [user dashboard](docs/screenshots/user-dashboard.png), [admin dashboard](docs/screenshots/admin-dashboard.png), and [mobile layout](docs/screenshots/mobile.png).
