# Tangy AI Restaurant Menu

Tangy AI is a responsive Angular restaurant menu application with a public browsing experience and an in-browser administration area. It uses browser `localStorage` as a local database, so no backend, Firebase project, API keys, or authentication setup is required.

This application was created as a learning project for using GitHub Copilot as an AI coding assistant.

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
- Validate product names, descriptions, categories, prices, and image URLs
- Prevent deletion of categories referenced by products
- Confirm destructive category and product deletions
- Show save, delete, validation, loading, and error feedback

The admin route is public in this version. Authentication is intentionally not implemented.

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
| `/admin` | Admin | Manage categories and products |
| Any unknown route | Redirect | Redirects to `/` |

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

On the first visit, `seed.json` initializes the database with:

- 3 categories: Entree, Appetizer, and Dessert
- 12 products with local images from `public/Images`

Existing stored data is never replaced or reseeded when the application reloads. Changes remain in the current browser and origin only. Clearing browser site data removes the database and restores the seed on the next first use.

This design is not shared storage and is not suitable for authentication, sensitive data, or a shared production database.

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
- Image URL may be omitted
- Image URL must be an HTTP(S) URL or a local `/Images/<file>` path
- At least one category must exist before a product can be created

## Resetting Demo Data

To return to the original seed data, clear the application's site data in the browser and reload:

1. Open browser developer tools
2. Find Application or Storage
3. Remove the `tangy-restaurant-db` local storage key, or clear site data
4. Reload the application

This deletes local CRUD changes for that browser and origin.
