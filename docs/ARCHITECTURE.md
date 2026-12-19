# System architecture
```mermaid
flowchart LR
 A[Visitor or registered user] --> B[React SPA]
 C[Admin] --> B
 B -->|same-origin JSON over HTTP/S| D[Express REST API]
 D --> E[Validation and JWT middleware]
 E --> F[Route handlers]
 F --> G[Mongoose ODM]
 G --> H[(MongoDB Atlas)]
 D --> I[Central error handler]
```
- Frontend uses Vite, React Router, Tailwind, reusable components and fetch.
- Development: Vite port 5173 proxies /api to Express port 5000. Production: Express serves Vite dist and REST routes from one origin; no cross-origin configuration necessary.
- Route modules are split by domain; middleware verifies JWT, fetches current user and checks role server-side. Zod validates input before querying.
- Responses use JSON except successful DELETE (204), static assets and SPA HTML.
- Database indexes on unique email, demoKey, property listing status/purpose/price and creation date; regex keyword search is simple and escaped but not a scalable full-text index.
- User favorites are an array of property references, updated with atomic addToSet/pull; inquiries reference users/properties with a historical property title.
- One Render Node web service; MongoDB Atlas remains external. Single process in-memory rate limit is suitable for demonstration, not horizontally scaled production.
