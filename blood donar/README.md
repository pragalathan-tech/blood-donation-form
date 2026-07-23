# LifeLink Blood Donors

A 3-tier Blood Donor Registration System: a static **frontend**, a Node/Express **backend REST API**, and a **MySQL database**. Donor data submitted through the form is validated on both the client and the server, then persisted permanently in MySQL — no localStorage involved.

```
lifelink-blood-donors/
├── frontend/
│   ├── index.html
│   ├── css/style.css
│   └── js/app.js
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   ├── routes/donorRoutes.js
│   ├── controllers/donorController.js
│   ├── models/donorModel.js
│   ├── config/database.js
│   └── middleware/validation.js
├── database/
│   └── schema.sql
└── README.md
```

**Data flow:** Frontend form → `fetch()` → Express route → validation middleware → controller → model (parameterized SQL) → MySQL → JSON response → success banner in the UI.

---

## 1. Prerequisites

- Node.js 18+ and npm
- MySQL 8.0+ (running locally or reachable remotely)
- Any static file server for the frontend (or just open the HTML file directly)

---

## 2. Database setup

1. Log in to MySQL:
   ```bash
   mysql -u root -p
   ```
2. Run the schema file, which creates the database and the `donors` table:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
   (Or open `database/schema.sql` in a MySQL client like Workbench/TablePlus and execute it.)
3. Verify the table exists:
   ```sql
   USE blood_donor_db;
   SHOW TABLES;
   DESCRIBE donors;
   ```

---

## 3. Backend setup

1. Move into the backend folder and install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Create your real `.env` from the example template:
   ```bash
   cp .env.example .env
   ```
3. Edit `.env` with your actual MySQL credentials:
   ```
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_actual_password
   DB_NAME=blood_donor_db
   PORT=5000
   CORS_ORIGIN=*
   ```
   `.env` is never committed or hardcoded into source — `config/database.js` reads exclusively from `process.env`.

4. Start the server:
   ```bash
   npm start
   ```
   or, for auto-reload during development:
   ```bash
   npm run dev
   ```
5. You should see:
   ```
   🚀 LifeLink Blood Donors API running at http://localhost:5000
   ✅ Connected to MySQL database: blood_donor_db
   ```
   If you see a connection error instead, double-check the credentials in `.env` and that MySQL is running.

---

## 4. Connecting the frontend to the backend

The frontend is plain HTML/CSS/JS — no build step required.

- Open `frontend/index.html` directly in a browser, **or** serve it with any static server, e.g.:
  ```bash
  cd frontend
  npx serve .
  ```
- `frontend/js/app.js` calls the backend at:
  ```js
  const API_BASE_URL = 'http://localhost:5000/api';
  ```
  If your backend runs on a different host/port, update this one line.
- Because the frontend and backend run on different origins/ports, the backend enables CORS (see `server.js`). For production, set `CORS_ORIGIN` in `.env` to your exact frontend URL instead of `*`.

---

## 5. API reference

Base URL: `http://localhost:5000/api`

| Method | Endpoint          | Description                        |
|--------|-------------------|------------------------------------|
| GET    | `/health`         | Health check                       |
| POST   | `/donors`         | Register a new donor               |
| GET    | `/donors`         | List all donors                    |
| GET    | `/donors/:id`     | Get a single donor by id           |
| DELETE | `/donors/:id`     | Delete a donor by id               |

### POST /api/donors — request body

```json
{
  "full_name": "Ananya Sharma",
  "date_of_birth": "1998-04-12",
  "gender": "Female",
  "blood_group": "O+",
  "mobile_number": "9876543210",
  "email": "ananya@example.com",
  "city": "Madurai",
  "area": "Anna Nagar",
  "last_donation_date": "2025-01-15",
  "availability_status": "Available",
  "emergency_contact": "9123456789",
  "consent": true
}
```

### Success response — `201 Created`

```json
{
  "success": true,
  "message": "Donor registered successfully.",
  "data": { "id": 1, "full_name": "Ananya Sharma", "...": "..." }
}
```

### Validation error — `400 Bad Request`

```json
{
  "success": false,
  "message": "Validation failed.",
  "errors": { "mobile_number": "A valid 10-digit mobile number is required." }
}
```

### Duplicate donor — `409 Conflict`

```json
{ "success": false, "message": "A donor with this mobile number is already registered." }
```

---

## 6. Testing the POST API directly (without the UI)

With the backend running, use `curl`:

```bash
curl -X POST http://localhost:5000/api/donors \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Ananya Sharma",
    "date_of_birth": "1998-04-12",
    "gender": "Female",
    "blood_group": "O+",
    "mobile_number": "9876543210",
    "email": "ananya@example.com",
    "city": "Madurai",
    "area": "Anna Nagar",
    "last_donation_date": "2025-01-15",
    "availability_status": "Available",
    "emergency_contact": "9123456789",
    "consent": true
  }'
```

You should get back a `201` response with the saved donor record, including its new `id`.

Try submitting it a second time with the same `mobile_number` — you should get a `409` duplicate error, proving the UNIQUE constraint and duplicate-check both work.

You can also test with Postman/Insomnia, or fetch the list:

```bash
curl http://localhost:5000/api/donors
```

---

## 7. Verifying the data is actually saved in MySQL

This confirms the data isn't just sitting in memory or localStorage — it's really in the database:

```bash
mysql -u root -p
```

```sql
USE blood_donor_db;
SELECT id, full_name, blood_group, mobile_number, city, created_at
FROM donors
ORDER BY created_at DESC;
```

You should see the row you just submitted through the form or via `curl`. Restart the backend server (`Ctrl+C` then `npm start` again) and query again — the data persists, because it lives in MySQL, not in the Node process.

---

## 8. Security notes

- All SQL queries use parameterized placeholders (`?`) via `mysql2` — no string-concatenated SQL, so no SQL injection.
- The backend **re-validates every field** in `middleware/validation.js` regardless of what the frontend already checked — a request sent straight to the API (bypassing the browser) is still fully validated.
- Database credentials live only in `.env` (gitignored in practice — add `.env` to your `.gitignore`), never in source code.
- The `mobile_number` column has a `UNIQUE` constraint at the database level as a second line of defense against duplicate registrations, in addition to the application-level check.
- CORS is explicitly configured rather than left wide open by default; set `CORS_ORIGIN` to your real frontend origin in production.
