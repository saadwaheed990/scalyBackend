# Changelog

## 2026-01-04
- Migrate authentication from MySQL to Firebase Authentication.
- Remove runtime use of MySQL (package removed) and mark SQL schema as deprecated.
- Add Firebase configuration support (`FIREBASE_SERVICE_ACCOUNT`, support for `GOOGLE_APPLICATION_CREDENTIALS`).
- Add `/debug/firebase` endpoint for troubleshooting Firebase configuration.
- Add `/api/auth/me` and `/api/auth/logout` endpoints and Postman collection for testing.
