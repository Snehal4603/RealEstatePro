# Data model (MongoDB)
| Collection | Main fields | Index / relationship |
|---|---|---|
| users | name, email, passwordHash, role, favorites[], timestamps | unique email; favorites reference properties |
| properties | title, description, city, address, type, purpose, price (INR), bedrooms, bathrooms, area (sq ft), images[], amenities[], featured, status, demoKey, timestamps | sparse unique demoKey; compound status/purpose/price and status/createdAt |
| inquiries | user, property, propertyTitle, message, phone, status, timestamps | user reference/index; property reference; createdAt index |
Passwords are hashed and excluded from default queries; users cannot set their role via registration.
Deleting a property intentionally retains inquiry history and filters missing favorites out of user responses. For a larger system, schedule cleanup of dangling favorite IDs or use soft deletes.
## SQL fundamentals (interview comparison, not executed)
In PostgreSQL, users and properties would use primary keys; a favorites join table would use (user_id,property_id) as a composite primary key and foreign keys. Inquiries would have user_id and property_id foreign keys. For example:
```sql
SELECT p.title, p.price FROM properties p
JOIN favorites f ON f.property_id=p.id
WHERE f.user_id=42 ORDER BY p.price ASC LIMIT 12 OFFSET 0;
```
MongoDB instead stores documents and uses Mongoose references and population. This project uses MongoDB, not PostgreSQL.
