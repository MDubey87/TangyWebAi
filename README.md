# Tangy AI Restaurant Menu

Tangy AI is a responsive Angular restaurant menu application with a public browsing experience and an in-browser administration area. It uses browser `localStorage` as a local database, so no backend, Firebase project, API keys, or authentication setup is required.

This application was created as a learning project for using GitHub Copilot as an AI coding assistant.

It includes demo-only local authentication and role-based navigation. Users must sign in before using the menu, and only accounts with the Admin role can open or change the administration area.

## Features

### Public menu

- Browse 12 seeded Italian dishes across 3 categories
- Search dishes by name or description
- Filter the menu by category
- Combine search and category filters
- View dish details in an accessible modal
- Close the modal with the close button, backdrop, or Escape key
- Restore keyboard focus to the opened dish card
- Loading, retry, no-results, and broken-image states
- Responsive desktop and mobile layouts

### Administration

- Create, edit, and delete categories
- Trim and de-duplicate category names case-insensitively
- Create, edit, and delete products
- Associate products with dynamically loaded categories
- Upload or replace product images when creating or editing products
- Validate product names, descriptions, categories, prices, and image files
- Prevent deletion of categories referenced by products
- Confirm destructive category and product deletions
- Show save, delete, validation, loading, and error feedback
- Create, edit, and delete local users
- Assign Admin or User roles
- Prevent deletion or demotion of the final administrator

### Authentication

- Sign in with a local username and password
- Restore the active session after a page reload
- Log out from the header
- Restrict the admin route to the Admin role
- Redirect unauthenticated users to the login page
- Use demo credentials because localStorage is not secure authentication

## Technology

- Angular 22 standalone components
- Angular Router
- Angular reactive and template-driven forms
- TypeScript 6
- RxJS
- Plain CSS with CSS variables, Grid, and Flexbox
- Vitest unit tests
- Browser `localStorage`

No CSS framework or external UI library is used.

## Routes

| Route | Page | Purpose |
| --- | --- | --- |
| `/` | Menu | Browse and filter dishes |
| `/login` | Login | Sign in with a local account |
| `/admin` | Admin | Manage users, categories, and products; Admin role required |
| Any unknown route | Redirect | Redirects to `/` |

Unauthenticated users are redirected to `/login`. The User role can access only `/` and the menu; the Admin role can access both `/` and `/admin`.

## Data Storage

The application stores one database object in `localStorage` under:

```text
tangy-restaurant-db
```

The database contains normalized category references:

```ts
interface Category {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  price: number;
  imageUrl: string;
}
```

Authentication data is stored separately:

```text
tangy-users
tangy-session
```

`tangy-users` contains local user records with `id`, `username`, `password`, and `role`. `tangy-session` contains the active session user ID.

Demo accounts are seeded on first use:

| Role | Username | Password |
| --- | --- | --- |
| Admin | `admin` | `admin123` |
| User | `user` | `user123` |

On the first visit, `seed.json` initializes the database with:

- 3 categories: Entree, Appetizer, and Dessert
- 12 products with local images from `public/Images`

Existing stored data is never replaced or reseeded when the application reloads. Changes remain in the current browser and origin only. Clearing browser site data removes the database and restores the seed on the next first use.

Uploaded product images are stored as data URLs within the product data in `localStorage`, not in `public/Images`. They remain available after reload in the same browser and origin, but browser storage is limited; saving reports an error if the quota is exceeded. Existing seeded images remain in `public/Images`.

This design is not shared storage and is not suitable for secure authentication or sensitive data. Passwords and route guards are demo-only and must not be considered production security.

## Getting Started

### Prerequisites

- Node.js
- npm

The package manager and Angular CLI versions are recorded in `package.json`.

### Install

From the project directory:

```bash
npm install
```

### Run locally

```bash
npm start
```

The development server is available at:

```text
http://localhost:4200/
```

Angular reloads the application when source files change.

### Build

Create a production build:

```bash
npm run build
```

Build output is written to `dist/`.

### Test

Run the Vitest unit test suite:

```bash
npm test
```

Tests cover seed initialization, persistence, storage errors, validation, CRUD behavior, search, category filtering, combined filtering, and image URL validation.

## Project Structure

```text
TangyWebAi/
├── public/
│   └── Images/                 # Seeded dish images
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── menu/           # Public menu, filters, and details modal
│   │   │   └── admin/          # Category and product management
│   │   ├── data/
│   │   │   └── seed.json       # Read-only initial database
│   │   ├── models/
│   │   │   └── restaurant.models.ts
│   │   ├── services/
│   │   │   └── local-data.service.ts
│   │   ├── utils/
│   │   │   └── menu-utils.ts
│   │   ├── app.routes.ts
│   │   └── app.ts
│   ├── index.html
│   ├── main.ts
│   └── styles.css
├── angular.json
└── package.json
```

## Validation Rules

### Users

- Username is required and must contain at least 3 characters
- Username must be unique without regard to case
- Password is required and must contain at least 6 characters
- Role must be `User` or `Admin`
- The final administrator cannot be deleted or demoted
- The currently signed-in user cannot be deleted

### Categories

- Name is required
- Name must contain at least 2 characters
- Leading and trailing whitespace is removed
- Names must be unique without regard to case
- A category cannot be deleted while products reference it

### Products

- Name is required
- Description is required
- Category is required and must exist
- Price must be a finite number of zero or greater
- An image is optional; select a PNG, JPEG, GIF, or WebP file no larger than 1 MiB
- When editing, leave the file selection empty to keep the current image
- Existing HTTP(S) and local `/Images/<file>` image references remain supported
- At least one category must exist before a product can be created

## Resetting Demo Data

To return to the original seed data, clear the application's site data in the browser and reload:

1. Open browser developer tools
2. Find Application or Storage
3. Remove `tangy-restaurant-db`, `tangy-users`, and `tangy-session`, or clear site data
4. Reload the application

This deletes local CRUD changes for that browser and origin.
