# Restaurant Website: Local Storage Plan

## Approach
Replace Firebase with localStorage-backed Angular services. A local JSON file seeds restaurant data on first use; a local authentication service seeds demo users and manages the active session. Role guards protect the menu and admin routes. Data is per browser and origin, not shared.

## Implementation sequence
1. Update requirements and this plan to describe local restaurant data, authentication, roles, and their limitations.
2. Create JSON seed data for three categories and twelve products, referencing `public/Images`.
3. Replace the Firestore service with typed localStorage CRUD, preserving existing records across reloads, surfacing storage errors, and preventing invalid category references or deletion of referenced categories.
4. Add local user/session storage with Admin and User roles, demo accounts, login, logout, and session restoration.
5. Add authentication and admin route guards; hide Admin navigation and controls from User accounts.
6. Update menu and admin components to use local services and add user management to the admin page.
7. Remove unused Firebase dependencies and active seed/deployment configuration; retain user-provided configuration files.
8. Update documentation and focused tests covering seed, persistence, login, session restoration, role guards, CRUD, reference integrity, and storage failures.
9. Run tests and the production build; verify login, menu, and admin behavior where possible.

## Considerations
- Demo-only login and role guards use localStorage; localStorage is not secure or shared across browsers.
- Plain-text demo passwords and sessions must never be presented as production authentication.
- Protect navigation and UI, but recognize that route guards cannot prevent browser data inspection or modification.
- Clearing site storage removes local changes and causes the seed to be applied on the next visit.
- Never overwrite existing local data on initialization or silently reset malformed stored data.
- Product image uploads are stored with products in browser localStorage, not written to `public/Images`. Support replacement on edit, validate file type and size, and surface storage quota failures.
