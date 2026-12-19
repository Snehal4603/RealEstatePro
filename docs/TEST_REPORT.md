# Verification report (19 December 2026)
Environment: Linux, Node 24.24.0, npm 11.21.3, MongoDB 7.0.14 on loopback, installed lockfile.
| Check | Actual outcome |
|---|---|
| npm install / dependency resolution | Successful, package-lock.json included |
| npm test | 18 passed, 0 failed (Supertest + mock model operations) |
| npm run test:db | 1 passed, 0 failed against temporary local MongoDB; DB-backed lifecycle |
| npm run seed | First run 13 inserted; second run 0 inserted, existing preserved |
| npm run admin | Test admin created successfully in temporary DB |
| npm run build | Successful Vite production build |
| Production API health | HTTP 200, connected |
| Production listing | 13 total; requested page limit 3 returned 3 |
| Production SPA fallback | /properties returned HTML with expected title |
| npm audit | 0 reported vulnerabilities at time of check (not a security guarantee) |
| Postman collection | JSON created/validated; individual requests not run inside Postman |
| PowerShell script | Reviewed; Windows PowerShell not available for execution here |
| Atlas / Render | Not deployed or tested on external account |
The first MongoDB startup failed due to environment Unix socket restrictions / separate command process lifetime; running with --nounixsocket and the test in the same shell resolved it. The dependency audit initially identified advisories; Mongoose and Zod were upgraded, tests/build rerun and final audit showed zero reported vulnerabilities.
The optional database integration test creates a randomly named database and drops it only at completion; use a dedicated test server and credentials, not production.
Manual acceptance checklist: register a new user, login/logout, filter and paginate, save/remove favorite, create inquiry, login admin, create/update/delete temporary listing, mark inquiry Contacted, verify customer sees new status, refresh nested SPA route, check mobile layout, then verify HTTPS deployed URL and health.

## Browser verification
After the system Chromium launcher proved unavailable, a temporary Playwright + headless Chromium runtime was installed outside the project. Actual production browser smoke check passed: homepage loaded database cards, sale list and property detail loaded, customer registered and was redirected back to property, favorite and inquiry were submitted, user dashboard reflected both, logout and admin login worked, admin inquiry status changed, and mobile homepage rendered (390 px). No uncaught frontend JavaScript page errors were reported. Six real screenshots are included in docs/screenshots. The test account emails shown are synthetic. Admin property CRUD was verified through the database integration test; it was not separately clicked through in the browser.
