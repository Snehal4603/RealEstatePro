# REST API
Base URL locally: http://localhost:5000/api (Vite proxies /api on port 5173). Render: https://YOUR-SERVICE.onrender.com/api. Content-Type: application/json for request bodies.
Authentication uses HTTP-only cookie by default; external clients can request bearer mode with login JSON {"email":"...","password":"...","mode":"token"}, then use Authorization: Bearer TOKEN. Tokens expire after eight hours. Account role is loaded from database per protected request.
| Method & path | Access | Success |
|---|---|---|
| GET /health | Public | 200 connected; 503 disconnected |
| POST /auth/register | Public | 201 user |
| POST /auth/login | Public | 200 user, cookie or explicit token |
| POST /auth/logout | Public | 200 clears cookie |
| GET /auth/me | Signed in | 200 user |
| GET /properties | Public | 200 items,total,page,limit,pages |
| GET /properties/:id | Public | 200 item (available only) |
| GET /account/favorites | Signed in | 200 items |
| PUT /account/favorites/:id | Signed in | 200 idempotent save |
| DELETE /account/favorites/:id | Signed in | 204 |
| GET /account/inquiries | Signed in | 200 latest 100 items |
| POST /account/inquiries | Signed in | 201 item |
| GET /admin/stats | Admin | 200 properties,available,users,inquiries,newInquiries |
| GET /admin/properties | Admin | 200 paginated items (all statuses) |
| POST /admin/properties | Admin | 201 item |
| PUT /admin/properties/:id | Admin | 200 item; full update |
| DELETE /admin/properties/:id | Admin | 204 |
| GET /admin/users?page=1 | Admin | 200 paginated user summary |
| GET /admin/inquiries?page=1 | Admin | 200 paginated inquiries |
| PATCH /admin/inquiries/:id | Admin | 200 updated inquiry |
List query: q, city, purpose=Sale/Rent, type=Apartment/Villa/House/Plot/Office, minPrice, maxPrice, featured=true/false, sort=newest/priceAsc/priceDesc, page (default 1), limit (default 12, max 50).
Request examples are in the Postman collection. Standard errors: 400 validation/malformed JSON, 401 invalid credentials/session, 403 missing role or cross-origin write, 404 absent record, 409 duplicate, 413 too large, 429 rate limit, 500 unexpected, 503 database unavailable.
Validation errors have shape {"message":"Validation failed.","errors":[{"field":"email","message":"..."}]}. Other errors have {"message":"..."}. No stack traces in API responses.
JWT is not an API key. An API key usually identifies a calling application rather than a human user; no static API key is necessary in this project. Never expose either token or keys in public frontend config.
