# Scaly backend (Firebase auth)

This backend uses Firebase Authentication for user signup and login. The old MySQL-based authentication has been removed/migrated to Firebase.

## Quick start

1. Copy `.env.example` to `.env` and set the following values:

- `FIREBASE_SERVICE_ACCOUNT` (or set `GOOGLE_APPLICATION_CREDENTIALS` to path of `serviceAccount.json`)
- `FIREBASE_API_KEY` (Web API key from Firebase project settings)

2. Install dependencies and start the server:

```bash
npm install
npm run dev
```

3. Test endpoints (Postman or curl):

- Health: `GET /health` → `{ "status": "ok" }`
- Signup: `POST /api/auth/signup` with JSON body `{ name, email, password }`
- Login: `POST /api/auth/login` with JSON body `{ email, password }` (sets `token_info` cookie)
- Me: `GET /api/auth/me` (requires cookie) → returns user info
- Logout: `POST /api/auth/logout` → clears cookie

### Postman collection
Import the `Scaly Backend` collection (use the collection JSON in the repo or copy from the previous instructions in the chat).

## Notes
- The `src/config/db.js` file is now a stub; MySQL is no longer required for auth.
- If you want to remove all SQL-related files, delete the `db/schema.sql` file and any `Database/` directories.

If you'd like, I can:
- Import the Postman collection into your Postman workspace, or
- Remove the SQL files entirely (delete them from the repo).
