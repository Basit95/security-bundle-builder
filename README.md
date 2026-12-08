# Security Bundle Builder

A responsive security system bundle builder developed as a frontend take-home assessment. The application allows users to configure a personalized security system through a multi-step product selection interface with a synchronized live review panel.

## Features

- Four-step accordion-based bundle builder.
- Responsive desktop, tablet, and mobile layouts based on the supplied Figma design.
- Data-driven product catalog served through a Laravel REST API.
- Independent quantities for each product variant.
- Synchronized product card and review panel quantity controls.
- Distinct selected product counters.
- Dynamic pricing, discounts, and savings calculations.
- Required product and quantity limit validation.
- Configuration persistence using localStorage.
- Saved configuration restoration on subsequent visits.
- Checkout confirmation prototype.
- Loading, error, and missing image states.
- Automated frontend and backend tests.

## Technology Stack

### Frontend

- React
- TypeScript
- Vite
- Redux Toolkit
- React Redux
- Axios
- Lucide React
- CSS
- Vitest
- ESLint

### Backend

- Laravel 12
- PHP 8.2+
- JSON-based product catalog
- REST API
- PHPUnit

## Project Structure

    security-bundle-builder/
    ├── frontend/
    │   ├── public/images/
    │   ├── src/
    │   │   ├── api/
    │   │   ├── components/
    │   │   ├── features/bundle/
    │   │   ├── hooks/
    │   │   ├── store/
    │   │   ├── styles/
    │   │   ├── tests/
    │   │   ├── types/
    │   │   └── utils/
    │   └── package.json
    ├── backend/
    │   ├── app/
    │   ├── resources/data/
    │   ├── routes/
    │   ├── tests/
    │   └── composer.json
    └── README.md

## Prerequisites

- Node.js 24 recommended
- npm
- PHP 8.2 or higher
- Composer 2
- Git

## Installation

Clone the repository and open the project directory.

### Backend Setup

    cd backend
    composer install
    cp .env.example .env
    php artisan key:generate

For Windows PowerShell, use:

    Copy-Item .env.example .env

If using the default SQLite configuration, create the database file if it does not exist:

    New-Item -ItemType File -Path database/database.sqlite -Force

Run the migrations:

    php artisan migrate

Start the Laravel development server:

    php artisan serve

Backend URL:

    http://127.0.0.1:8000

### Frontend Setup

Open another terminal:

    cd frontend
    npm ci
    cp .env.example .env

For Windows PowerShell, use:

    Copy-Item .env.example .env

The frontend environment configuration should contain:

    VITE_API_BASE_URL=http://127.0.0.1:8000/api

Start the development server:

    npm run dev

Frontend URL:

    http://localhost:5173

Both development servers must be running.

## API

### GET /api/bundle/catalog

Returns the product catalog, builder steps, product variants, pricing, initial selections, shipping information, and satisfaction guarantee information.

The catalog is defined in:

    backend/resources/data/bundle-catalog.json

The API does not require authentication or a product database.

## State Management

Redux Toolkit is used as the single source of truth for bundle selections, active variants, and quantities.

Each product variant is identified using a composite product and variant key. This ensures that selecting a different variant does not overwrite existing quantities.

Memoized selectors derive review items, selected product counts, category groups, and bundle totals directly from the current state.

## Persistence

The Save my system for later action stores the current configuration in localStorage.

On subsequent visits, the application fetches the current product catalog and restores the saved configuration. Saved selections are validated against the available products, supported variants, and quantity limits.

Invalid or corrupted saved data is handled without crashing the application.

## Pricing

All monetary values are represented as integer cents to avoid floating-point calculation errors.

The bundle total includes equipment charges, the first month of the selected subscription, and applicable shipping charges.

Equipment and recurring subscription charges are also calculated separately.

## Testing

### Frontend

    cd frontend
    npx vitest run
    npx tsc --noEmit -p tsconfig.app.json
    npm run lint
    npm run build

### Backend

    cd backend
    php artisan test

## Design Decisions and Trade-offs

- React and Vite were selected to keep the frontend lightweight and independent of the backend framework.
- Laravel provides a structured REST API backed by a JSON catalog without requiring a product database.
- Custom CSS was used to reproduce the supplied Figma layouts without introducing a UI component framework.
- One image asset is reused across each product's color variants. CSS filters provide approximate variant colors while reducing duplicate assets.
- The original Figma font could not be conclusively identified from the supplied export, so Poppins is used as a close substitute.
- The expanded layouts for the remaining builder steps follow the design system established by the supplied camera selection screen.
- The supplied design contains inconsistent Wyze Cam Pan v3 pricing. The review-panel pricing was used to maintain consistent calculations and reproduce the initial bundle total of $187.89.
- The displayed bundle savings exclude the separately displayed free-shipping discount, matching the reference total.
- Financing is an illustrative estimate rather than an actual financing offer.
- Checkout is a prototype confirmation and does not process payments.
- Saved configurations are browser-specific and are not synchronized across devices.

## Assessment Scope

This project focuses on frontend design fidelity, responsive behavior, reusable components, predictable state management, and functional interactions.

The Laravel REST API is included as an additional backend implementation.

## Author

Basit Ahmed