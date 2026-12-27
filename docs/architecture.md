# SAFEHER frontend architecture

The application is a React, JavaScript, JSX, and Vite SPA in `frontend/src/`.

## Separation of concerns

- `auth/`: authentication context and protected routes
- `components/`: reusable UI
- `dashboard/`: role-specific workspace screens
- `pages/modules/`: eight SAFEHER module experiences
- `services/`: LocalStorage-backed data operations
- `i18n/`: localized interface resources

## Future API compatibility

Domain services expose functions that can later be replaced by API implementations. Components should continue using service functions and should not access LocalStorage directly. Authentication remains isolated in the auth service and context.
