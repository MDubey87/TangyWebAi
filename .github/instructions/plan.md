# Restaurant Website: Local Storage Plan

## Approach
Replace Firebase with a localStorage-backed Angular data service. A local JSON file seeds the database on first use; thereafter CRUD reads and writes localStorage without modifying or reapplying the seed. Data is per browser and origin, not shared.

## Implementation sequence
1. Update requirements and this plan to describe local data and its limitations.
2. Create JSON seed data for three categories and twelve products, referencing `public/Images`.
3. Replace the Firestore service with typed localStorage CRUD, preserving existing records across reloads, surfacing storage errors, and preventing invalid category references or deletion of referenced categories.
4. Update menu and admin components to use the local service and accept local image paths.
5. Remove unused Firebase dependencies and active seed/deployment configuration; retain user-provided configuration files.
6. Update documentation and focused tests covering first-use seed, persistence, CRUD, reference integrity, and storage failures.
7. Run tests and the production build; verify local menu and CRUD where possible.

## Considerations
- No login or shared backend; localStorage is not secure or shared across browsers.
- Clearing site storage removes local changes and causes the seed to be applied on the next visit.
- Never overwrite existing local data on initialization or silently reset malformed stored data.
