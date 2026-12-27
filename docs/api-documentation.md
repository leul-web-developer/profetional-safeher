# SAFEHER frontend service contract

This phase has no HTTP API. Browser interactions are implemented through centralized frontend services.

- `auth.service.js`: demo users, sessions, registration and profile updates
- `storage.service.js`: LocalStorage reads and writes
- `data.service.js`: courses, scholarships, opportunities, posts and notifications
- `media.service.js`: temporary browser object-URL previews and future media-storage adapter boundary

These functions can be replaced by typed API adapters later without moving business state access into React components.
