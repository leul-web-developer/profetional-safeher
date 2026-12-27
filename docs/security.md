# SAFEHER frontend demo security

## Current status

The SAFEHER frontend demo uses browser LocalStorage for demonstration accounts and application data. It does not provide production authentication, authorization enforcement outside the browser, encrypted storage, or real case management.

- Demo passwords are stored in browser LocalStorage for this phase and must not be reused from real accounts.
- Protected routes improve navigation only; the browser user can modify frontend state.
- Safety and protection forms must not collect real confidential case information.
- Local file previews remain in browser memory or object URLs and are not uploaded to a server.

## Future backend integration

A future backend must replace `auth.service.js` and data services with server API calls, add server-side authentication and authorization, validate every request, protect confidential reports, and provide secure storage and audit controls.
