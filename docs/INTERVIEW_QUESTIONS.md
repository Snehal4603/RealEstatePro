# Interview preparation
## 60-second project pitch
I built RealEstatePro, a property listing and management platform. I used React and Tailwind for a responsive UI, Express REST routes for JSON communication, and MongoDB with Mongoose for persistence. Authentication uses a JWT in an HTTP-only cookie; users save favorites and submit inquiries while server-side role checks restrict admin actions. I implemented validation, pagination, database indexes, error responses, automated HTTP-level tests, and a Render Blueprint for single-service deployment.
## Questions and sample answers
1. Why React? Components let me share cards, navigation, forms and loading/error UI. State drives filters and forms; React Router maps paths to pages.
2. How does the request flow? React calls /api using fetch; Express validates the request, checks authentication if required, queries MongoDB with Mongoose, returns JSON and an appropriate status.
3. REST methods? GET reads; POST creates; PUT fully replaces editable fields or saves a favorite idempotently; PATCH changes inquiry status; DELETE removes a record.
4. Difference between 401 and 403? Missing or invalid identity vs known identity without permission.
5. Why Mongoose? It maps documents to models, enforces schema rules and supports indexes/references. Zod handles request validation earlier.
6. How does JWT work? Express signs user ID and expiry using HS256. Middleware verifies the signature and expiration, loads the user and checks database role. A JWT is signed, not encrypted.
7. Why bcrypt? It uses a salt and computational cost to reduce password cracking risk. Never store plaintext passwords. The cost factor is 12 for accounts.
8. Why cookies instead of localStorage? HTTP-only prevents ordinary JavaScript from reading the token; SameSite and origin checks mitigate CSRF; Secure requires HTTPS in production.
9. Can JWT logout revoke bearer tokens? No. Logout clears the cookie; an already issued token remains valid until expiry. Revocation/refresh rotation is a future enhancement.
10. Why use role checks in backend? Hiding admin page in React is not authorization; direct API calls still require admin role.
11. How did you optimize search? Limit/page controls, server-side filters, indexes, deterministic sort. Escaped regex avoids regex injection but may scan documents; Atlas Search is a future improvement.
12. How did you avoid duplicate favorites? MongoDB atomic $addToSet; deletion uses $pull.
13. Why use centralized error handling? Consistent client errors, appropriate status codes and no stack trace leakage.
14. How do you test APIs? Supertest exercises Express routes with mocked database methods; optional integration test uses an isolated real MongoDB; Postman collection permits manual requests with saved token variables.
15. Difference between API key and JWT? API key identifies a client application; JWT carries signed claims and expiry. This project uses JWT, not an API key.
16. Git process? Branch, meaningful commit, push, CI tests/build, review and deploy. Ignore secrets and dependency directories.
17. Why one Render service? Express serves the compiled React app on the same origin, avoiding separate deployment/cookie cross-origin issues.
18. What are the limitations? No email, payment, maps or broker verification. Photos/listings demo only. In-memory rate limiting, offset pagination, no refresh tokens, no load tests or security certification. Production needs monitoring, backups, accessibility and security review.
## Resume entry
RealEstatePro | React, Tailwind CSS, Node.js, Express, MongoDB, Mongoose, JWT
- Developed a full-stack property discovery and management application with search/filtering, paginated listings, saved properties, inquiry tracking and admin CRUD.
- Implemented server-side authentication and role authorization, password hashing, validation, centralized errors and a reusable REST API.
- Added automated API tests, Postman collection, CI workflow and Render deployment configuration.
Only claim live deployment after your Render verification succeeds.
