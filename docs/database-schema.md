# SAFEHER local data

This frontend-only phase does not use a database. Data is stored under namespaced SAFEHER keys in browser LocalStorage.

Major LocalStorage collections include users, session, courses, scholarships, opportunities, posts, notifications, and profile values.

The persisted shapes are JavaScript objects. Reads and writes are centralized in `frontend/src/services/storage.service.js` and `frontend/src/services/data.service.js`.

Before a production database is introduced, sensitive protection reports and account data require a reviewed schema, server-side authorization, encryption, retention, deletion, audit, and backup requirements.

PostgreSQL, Neon, Prisma, migrations, and server database credentials are intentionally disabled and postponed until backend development is explicitly authorized.
