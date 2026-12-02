<div align="center">

# 🍽️ Smart Mess Queue & Food Waste Optimization Platform

**A full-stack web application for hostel mess management: slot-based meal reservations, a live digital queue, and food-waste tracking with analytics.**

[Live Application](https://client-sooty-ten-21.vercel.app/login) · [GitHub Repository](https://github.com/revanth526/Smart-Mess-Queue)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?logo=socketdotio&logoColor=white)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Problem Statement](#problem-statement)
- [Key Features](#key-features)
- [Screenshots and Application Preview](#screenshots-and-application-preview)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Database Design](#database-design)
- [Authentication and Security](#authentication-and-security)
- [Real-Time Queue Workflow](#real-time-queue-workflow)
- [Food Waste Calculation](#food-waste-calculation)
- [Installation and Local Setup](#installation-and-local-setup)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Known Limitations and Future Improvements](#known-limitations-and-future-improvements)
- [Contributing](#contributing)
- [License](#license)
- [Author and Contact](#author-and-contact)

---

## Overview

**Smart Mess Queue** replaces paper lists and unstructured crowds in a hostel dining hall with three connected workflows:

1. **Reservation:** students book a time slot for a published meal, with per-slot capacity enforced by the backend.
2. **Queue:** students check in digitally when their slot is near, receive a sequential queue number, and watch their position update live over Socket.IO. Administrators advance each entry through the serving lifecycle and can add walk-ins.
3. **Waste tracking:** administrators log prepared, served, and wasted food (kg) per meal, and the platform computes waste percentages and aggregates by date and meal type.

**Intended users**

| Role                              | What they do                                                                                                                    |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Student (`STUDENT`)               | Browse menus, book and cancel slots, check in, track queue position, rate completed meals                                       |
| Mess administrator (`MESS_ADMIN`) | Configure the mess and meals, manage the dish catalog and daily menus, run the live queue, log food quantities, review feedback |

## Problem Statement

| Problem                         | How the platform addresses it (verified in code)                                                                                                    |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Long queues during meal hours   | Meals are split into generated time slots with a capacity each; bookings atomically increment a slot counter and are rejected when the slot is full |
| Unpredictable crowd levels      | Check-in creates a sequence-numbered queue entry; students and admins see live queue state pushed via Socket.IO                                     |
| Manual meal management          | Mess settings, per-meal timing/cutoff/capacity rules, a reusable dish catalog and daily menus are managed from an admin dashboard                   |
| Inefficient meal booking        | One booking per student per meal, booking cutoff and cancellation cutoff rules, and duplicate protection are enforced server-side                   |
| Food overproduction and wastage | Admins record prepared, served, and wasted kilograms per meal; the backend rejects inconsistent totals and reports waste percentage                 |
| Lack of operational insights    | Aggregated food-waste analytics (summary, by meal type, by date), feedback analytics, and an operational overview in the admin dashboard            |

## Key Features

### Authentication and Security

- Student login with a numeric **Student ID**; administrator login with **email** (the login page has separate Student / Admin tabs).
- Public registration always creates a `STUDENT`; the `MESS_ADMIN` role cannot be self-assigned.
- JWT **access tokens** plus **rotating refresh tokens** stored in the database and delivered as an `httpOnly` cookie.
- Passwords hashed with **bcryptjs** (configurable rounds, default 12).
- Role-based authorization middleware on API routes, and role-aware protected routes in the React app.
- Request validation with **Zod**, `helmet` security headers, and an authenticated Socket.IO handshake.

### Mess and Menu Management

- Mess profile (name, location, total capacity, active flag).
- Per-meal configuration for breakfast, lunch, and dinner: start/end time, slot duration, booking cutoff, cancellation cutoff, default slot capacity, average serving time.
- Reusable **menu item catalog** with availability toggle.
- **Daily menus** per date and meal type with dish snapshots; time slots are generated automatically from the meal configuration.
- Menu deletion is protected when bookings exist; slot regeneration is refused when active bookings exist.

> The schema models multiple messes, but the API operates on a single default mess (see [Known Limitations](#known-limitations-and-future-improvements)).

### Smart Meal Booking

- Menu browsing and slot selection for students.
- Atomic capacity check and increment inside a database transaction (overbooking prevention).
- Validation: slot must belong to the menu, slot must not have started, booking cutoff must not have passed, and a student cannot hold two active bookings for the same meal.
- Cancellation with its own cutoff; capacity is released on cancel and a cancelled booking can be re-booked.

### Real-Time Queue Management

- Student **check-in** from 45 minutes before the slot starts until 15 minutes after it ends.
- Sequential, per-menu **queue sequence numbers** (unique per menu).
- Statuses: `CHECKED_IN` → `WAITING` → `SERVING` → `SERVED`, plus `NO_SHOW`.
- Admin controls: start serving, complete, mark no-show, and add **walk-ins** (walk-ins enter directly as `WAITING`).
- Live updates: the server emits `queue:updated` to a per-menu room after each committed change; the client subscribes and refetches.

### Food Waste Optimization

- Admin food log per mess, date, and meal: prepared kg, served kg, wasted kg, optional notes.
- Computed remaining kg and waste percentage on every response.
- One log per mess + date + meal type; update, delete, filter by date range or meal type.
- Analytics endpoint with totals, per-meal-type breakdown, and per-date breakdown; the dashboard renders SVG-based charts.

### Student Feedback and Analytics

- Star rating (1–5) with optional comment, linked one-to-one to a booking.
- Feedback is only accepted for the student's own booking that was checked in (or further along) and not for future meals.
- Students can view, edit, and delete their feedback; administrators can list, analyze, and moderate.
- Admin feedback analytics and an operational-metrics endpoint.

## Screenshots and Application Preview

No screenshots are committed yet; `docs/screenshots/` exists as the placeholder location. The live deployment is a client-rendered single-page app and could not be visually inspected during documentation, and both dashboards require authentication, so no screenshots were fabricated.

To add real screenshots, capture them from your own running instance, save them using the names below, and embed them with relative paths such as `![Login](docs/screenshots/login.png)`.

| Category                                   | Suggested file                                                |
| ------------------------------------------ | ------------------------------------------------------------- |
| Login and Registration                     | `docs/screenshots/login.png`, `docs/screenshots/register.png` |
| Student dashboard and meal booking         | `docs/screenshots/student-booking.png`                        |
| Queue management (admin)                   | `docs/screenshots/admin-live-queue.png`                       |
| Admin dashboard (menus, catalog, settings) | `docs/screenshots/admin-dashboard.png`                        |
| Food waste analytics                       | `docs/screenshots/admin-food-waste.png`                       |

The admin dashboard has six tabs: **Live Queue**, **Daily Menus**, **Menu Items**, **Food Waste**, **Feedback**, and **Mess Settings**. The student page is a single page with menu/slot booking, "My Meal Bookings", a dining-hall queue status panel, and a feedback prompt.

## Technology Stack

Versions below are the resolved versions in each package's `package-lock.json`.

| Layer                 | Technology                                             | Version                                |
| --------------------- | ------------------------------------------------------ | -------------------------------------- |
| **Frontend**          | React, React DOM                                       | 19.x                                   |
|                       | Vite                                                   | 6.4                                    |
|                       | React Router                                           | `^7.0.0` (client manifest)             |
|                       | TanStack React Query                                   | `^5.60.0` (client manifest)            |
|                       | Axios                                                  | `^1.7.0` (client manifest)             |
|                       | Tailwind CSS, PostCSS, Autoprefixer                    | 3.4                                    |
| **Backend**           | Node.js (see `.nvmrc`)                                 | 24                                     |
|                       | Express                                                | 4.22                                   |
|                       | Morgan (request logging)                               | `^1.10.0`                              |
| **Database**          | PostgreSQL                                             | 16 (Docker image `postgres:16-alpine`) |
|                       | Prisma ORM / Client (server)                           | 6.19                                   |
| **Real-time**         | Socket.IO / Socket.IO Client                           | 4.8                                    |
| **Auth and security** | jsonwebtoken                                           | 9.0                                    |
|                       | bcryptjs                                               | 2.4                                    |
|                       | helmet                                                 | 8.3                                    |
|                       | cookie-parser, cors                                    | `^1.4.7`, `^2.8.5`                     |
| **Validation**        | Zod                                                    | 3.25                                   |
| **Testing**           | Vitest + Testing Library + jsdom (client)              | Vitest 2.1                             |
|                       | Jest + Supertest (server)                              | Jest 29.7                              |
| **Dev tools**         | ESLint 8, Prettier 3, concurrently, Prisma CLI         | see manifests                          |
| **Deployment**        | Vercel (frontend, SPA rewrite in `client/vercel.json`) | n/a                                    |

**Notes**

- The codebase is **JavaScript** (`.js` / `.jsx`, CommonJS on the server, ES modules on the client). TypeScript only appears as a client dev dependency used by tooling.
- The root `package.json` pins Prisma `^7.10.1`, while `server/package.json` pins Prisma `^6.1.0` (locked at 6.19.3). The `db:*` scripts delegate to `server/`, so the server's Prisma 6 CLI and schema format are what the project uses.
- `express-rate-limit` is listed as a server dependency but is **not used** anywhere in `server/src` (see [Authentication and Security](#authentication-and-security)).

## System Architecture

```mermaid
flowchart TD
    U["Student / Administrator"] --> FE["React SPA<br/>(Vite, React Router, React Query)"]
    FE -->|"REST /api (Axios, Bearer token)"| API["Express app<br/>helmet, cors, cookie-parser, JSON"]
    FE <-->|"Socket.IO (JWT handshake)"| WS["Socket.IO server<br/>room queue:menuId"]
    API --> R["Routes"]
    R --> MW["Middleware<br/>authenticate, authorize, Zod validate"]
    MW --> C["Controllers"]
    C --> S["Services<br/>business rules"]
    S --> REPO["Repositories"]
    REPO --> P["Prisma Client"]
    P --> DB[("PostgreSQL")]
    S -.->|"after commit"| WS
```

**Request flow.** The client calls `/api/...` with `Authorization: Bearer <accessToken>`. The route applies `authenticate`, optional `authorize(role)`, and a Zod `validate(schema)` over `{ body, query, params }`. The controller delegates to a service that enforces business rules and calls repositories, which use Prisma. Responses use the envelope `{ success: true, data }` or `{ success: false, error: { code, message, details? } }`.

**Real-time flow.** The client opens a Socket.IO connection authenticated with the access token, emits `join:queue` with a `menuId`, and listens for `queue:updated`. Queue services emit that event to the room `queue:<menuId>` only after the database transaction has committed. The client treats the event as a signal to refresh its queue data.

## Project Structure

```text
Smart-Mess-Queue/
├── client/                      # React single-page app (Vite)
│   ├── src/
│   │   ├── api/                 # Axios instance (silent token refresh) and API modules
│   │   ├── components/          # ProtectedRoute, admin tabs, charts, feedback modal
│   │   ├── context/             # AuthContext
│   │   ├── hooks/               # React Query hooks (auth, bookings, queue, admin, food log, feedback)
│   │   ├── pages/               # Login, Register, StudentBookingPage, AdminDashboardPage
│   │   ├── router/              # Route table, guest and role-protected routes
│   │   ├── services/            # Socket.IO client singleton
│   │   └── __tests__/           # Vitest + Testing Library tests
│   ├── vercel.json              # SPA rewrite to index.html
│   └── vite.config.js           # Dev proxy for /api and /socket.io, @ and @shared aliases
├── server/                      # Express API
│   ├── prisma/
│   │   ├── schema.prisma        # Data model
│   │   ├── migrations/          # SQL migrations
│   │   └── seed.js              # Development admin seed
│   └── src/
│       ├── config/              # env, jwt, cookies, cors, constants
│       ├── controllers/         # HTTP handlers
│       ├── services/            # Business logic
│       ├── repositories/        # Prisma data access
│       ├── routes/              # Route modules (mounted under /api)
│       ├── middleware/          # authenticate, authorize, validate, error handler
│       ├── validators/          # Zod schemas
│       ├── sockets/             # Socket.IO setup and queue event emitter
│       ├── errors/, utils/, lib/
│       ├── __tests__/           # Jest tests
│       ├── app.js               # Express app
│       └── server.js            # HTTP + Socket.IO bootstrap
├── shared/                      # Shared constants, types and Zod validators (consumed by the client via the @shared alias)
├── scripts/setup-dev.ps1        # Windows development setup helper
├── docs/screenshots/            # Placeholder for README screenshots
├── docker-compose.yml           # PostgreSQL 16 for local development
├── .env.example                 # Environment template
├── .nvmrc                       # Node.js version (24)
└── package.json                 # Root scripts (dev, build, lint, test, db:*)
```

The repository also contains a few log/artifact files (`server-err.txt`, `server-out.txt`, `server/*.txt`, `desktop.ini`, `folderico-blue.ico`) that are not part of the application.

## Database Design

PostgreSQL via Prisma. Primary keys are UUID strings. Table names are mapped with `@@map` (for example `users`, `messes`, `bookings`).

```mermaid
erDiagram
    User ||--o{ Booking : makes
    User ||--o{ Feedback : writes
    User ||--o{ FoodLog : records
    User ||--o{ RefreshToken : owns
    User ||--o{ QueueEntry : "queues as"
    Mess ||--o{ MealConfig : configures
    Mess ||--o{ MenuItem : catalogs
    Mess ||--o{ Menu : serves
    Mess ||--o{ FoodLog : logs
    Menu ||--o{ MenuDish : lists
    MenuItem ||--o{ MenuDish : "snapshotted as"
    Menu ||--o{ TimeSlot : "split into"
    Menu ||--o{ Booking : receives
    Menu ||--o{ QueueEntry : has
    Menu ||--o{ Feedback : rated_in
    Menu |o--o{ FoodLog : linked_to
    TimeSlot ||--o{ Booking : holds
    TimeSlot ||--o{ QueueEntry : groups
    Booking ||--o| QueueEntry : "checks in as"
    Booking ||--o| Feedback : "rated by"
```

| Model          | Purpose and key fields                                                                                                                                                                                          | Constraints and indexes                                                                    |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `User`         | `name`, optional `email`, optional `studentId`, optional `rollNo`, `passwordHash`, `role` (`STUDENT` / `MESS_ADMIN`), `isActive`                                                                                | `email`, `studentId`, `rollNo` are each unique                                             |
| `RefreshToken` | `token`, `expiresAt`, `isRevoked`, `userId`                                                                                                                                                                     | `token` unique; cascade delete with user; indexes on `(userId, isRevoked)` and `expiresAt` |
| `Mess`         | `name`, `location`, `totalCapacity`, `isActive`                                                                                                                                                                 | n/a                                                                                        |
| `MealConfig`   | Per meal type: `startTime`/`endTime` (`HH:mm` strings), `slotDurationMinutes` (20), `bookingCutoffMinutes` (30), `cancellationCutoffMinutes` (30), `defaultSlotCapacity` (50), `averageServingTimeSeconds` (30) | Unique `(messId, mealType)`                                                                |
| `MenuItem`     | Reusable dish catalog entry: `name`, `category`, `defaultServingGrams`, `isAvailable`                                                                                                                           | Unique `(messId, name)`; index `(messId, isAvailable)`                                     |
| `Menu`         | A meal service on a date: `messId`, `date`, `mealType`                                                                                                                                                          | Unique `(messId, date, mealType)`                                                          |
| `MenuDish`     | Dish snapshot on a menu (`dishName`, `dishCategory`, `servingGrams`, `sortOrder`); optional link to `MenuItem`                                                                                                  | Cascade delete with menu; `menuItem` set null on delete                                    |
| `TimeSlot`     | `startTime`, `endTime`, `capacity`, `currentBookings`                                                                                                                                                           | Cascade delete with menu; indexes on `menuId` and `(menuId, startTime)`                    |
| `Booking`      | `studentId`, `menuId`, `slotId`, `status`, `entryType`, lifecycle timestamps (`bookedAt`, `checkedInAt`, `waitingAt`, `servingAt`, `servedAt`, `cancelledAt`, `noShowAt`)                                       | Unique `(studentId, menuId)`; several status/menu indexes                                  |
| `QueueEntry`   | `menuId`, `slotId`, optional `bookingId`, optional `studentId`, `entryType`, `status`, `sequenceNumber`, `studentIdentifier` (walk-ins), timestamps                                                             | `bookingId` unique; unique `(menuId, sequenceNumber)`                                      |
| `FoodLog`      | `messId`, optional `menuId`, `date`, `mealType`, `preparedKg`, `servedKg`, `wastedKg`, `notes`, `createdById`                                                                                                   | Unique `(messId, date, mealType)`                                                          |
| `Feedback`     | `studentId`, `bookingId`, `menuId`, `rating`, `comment`                                                                                                                                                         | `bookingId` unique (one feedback per booking)                                              |

**Enums:** `Role` (`STUDENT`, `MESS_ADMIN`), `MealType` (`BREAKFAST`, `LUNCH`, `DINNER`), `BookingStatus` (`BOOKED`, `CHECKED_IN`, `WAITING`, `SERVING`, `SERVED`, `CANCELLED`, `NO_SHOW`, `WALK_IN`), `EntryType` (`BOOKING`, `WALK_IN`), `QueueStatus` (`CHECKED_IN`, `WAITING`, `SERVING`, `SERVED`, `NO_SHOW`).

**Business rules enforced in services**

- One booking row per student per menu; a cancelled booking can be reactivated.
- Slot `currentBookings` is incremented only while below `capacity`, inside a transaction.
- Feedback requires a checked-in-or-later booking, an integer rating from 1 to 5, and is limited to one per booking.
- Food log totals must satisfy `servedKg + wastedKg <= preparedKg`.

Two migrations exist: `20261027105334_init_schema` and `20261102120000_student_id_and_optional_email`.

## Authentication and Security

```mermaid
sequenceDiagram
    participant C as Client
    participant A as API
    participant D as PostgreSQL
    C->>A: POST /api/auth/login (studentId or email, password)
    A->>D: Find user, verify bcrypt hash
    A->>D: Store new refresh token
    A-->>C: { user, accessToken } + httpOnly refresh_token cookie
    C->>A: API request with Authorization: Bearer accessToken
    A-->>C: 401 when access token expired
    C->>A: POST /api/auth/refresh (cookie sent automatically)
    A->>D: Revoke old token, store rotated token
    A-->>C: New accessToken + new refresh cookie
    C->>A: Retry original request
```

| Area             | Implementation                                                                                                                                                                        |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Access token     | JWT signed with `JWT_ACCESS_SECRET`, claims `userId` and `role`, expiry `ACCESS_TOKEN_EXPIRY` (default `15m`); sent as a Bearer header                                                |
| Refresh token    | 64 random bytes (hex), stored in `refresh_tokens`, expiry `REFRESH_TOKEN_EXPIRY` (default `7d`), rotated on every refresh; reuse of a revoked token revokes all of that user's tokens |
| Cookie           | Name `refresh_token`, `httpOnly`, path `/api/auth`; `secure` in production; `sameSite` is `lax` in development and `none` in production unless `COOKIE_SAME_SITE` overrides it        |
| Client storage   | The access token is kept in `localStorage` and attached by an Axios interceptor, which also performs silent refresh on `401`                                                          |
| Passwords        | `bcryptjs` with `BCRYPT_ROUNDS` (default 12). Registration requires 8 to 128 characters with at least one lowercase letter, one uppercase letter, and one digit                       |
| Login separation | Students log in by Student ID; the email login only succeeds for `MESS_ADMIN` accounts. Failed lookups still perform a hash to reduce timing differences                              |
| Authorization    | `authorize(...roles)`, `requireAdmin`, `requireStudent` middleware; React `ProtectedRoute` with `allowedRoles`                                                                        |
| Validation       | Zod schemas validate `{ body, query, params }` for most routes                                                                                                                        |
| Headers          | `helmet()` with default options; JSON and URL-encoded body limit 1 MB                                                                                                                 |
| CORS             | `credentials: true`; the origin callback currently **allows every origin** (the allow-list branches fall through to a permissive fallback)                                            |
| Rate limiting    | **Not implemented.** `express-rate-limit` is installed but never wired up                                                                                                             |
| Sockets          | Connection requires a valid access token (handshake `auth.token` or Bearer header)                                                                                                    |

**Admin account provisioning.** On startup the server creates an admin user if no `MESS_ADMIN` exists, using `ADMIN_EMAIL` and `ADMIN_PASSWORD` when set. The source contains fallback defaults for both. The development seed (`npm run db:seed`) also sets this admin and refuses to run when `NODE_ENV=production`. **Always set your own `ADMIN_EMAIL` and `ADMIN_PASSWORD` (and unique JWT secrets) in any shared or deployed environment**, and change the password after first login.

## Real-Time Queue Workflow

```mermaid
flowchart TD
    A([Student books a slot]) --> B["Booking: BOOKED<br/>slot count + 1"]
    B -->|"cancel before cutoff"| X["Booking: CANCELLED<br/>slot count - 1"]
    B -->|"check-in window open:<br/>45 min before slot to 15 min after slot end"| C["Queue entry: CHECKED_IN<br/>sequence number assigned"]
    C -->|"mark-waiting (student or admin)"| D["WAITING"]
    W([Admin adds walk-in]) --> D
    D -->|"admin: start-serving"| E["SERVING"]
    C -->|"admin: start-serving"| E
    E -->|"admin: complete"| F["SERVED"]
    C -->|"admin: no-show"| N["NO_SHOW"]
    D -->|"admin: no-show"| N
    E -->|"admin: no-show"| N
```

**Transition rules (from `queue.service.js`)**

- **Check-in:** booking must be the student's own, in `BOOKED` state, not already checked in, and inside the check-in window. Creates a `QueueEntry` (`CHECKED_IN`) with the next per-menu sequence number and sets the booking to `CHECKED_IN`.
- **Mark waiting:** only from `CHECKED_IN`; a student can advance only their own entry. Mirrors `WAITING` onto the booking.
- **Walk-in:** admin supplies `menuId` and optional `slotId` / `studentIdentifier`; the entry is created directly as `WAITING`.
- **Start serving:** from `WAITING` or `CHECKED_IN`; rejected if already `SERVING` or `SERVED`.
- **Complete:** only from `SERVING`.
- **No-show:** any state except `SERVED`.
- Each successful transition emits `queue:updated` after the transaction commits.

**Socket.IO events**

| Event           | Direction       | Payload                                                    |
| --------------- | --------------- | ---------------------------------------------------------- |
| `join:queue`    | client → server | `menuId` (string); joins room `queue:<menuId>`             |
| `leave:queue`   | client → server | `menuId` (string)                                          |
| `queue:updated` | server → client | `{ menuId, timestamp, ...details such as sequenceNumber }` |

## Food Waste Calculation

Quantities are in kilograms. **Wasted quantity is entered by the administrator**; it is not derived from prepared and served.

```text
Remaining Food (kg) = Prepared − Served − Wasted
Waste Percentage    = (Wasted ÷ Prepared) × 100      (0 when Prepared = 0)
```

Rounding: remaining is rounded to 3 decimals and the percentage to 2 decimals.

**Validation (both Zod schema and service):** all three values are non-negative numbers, and `Served + Wasted` must not exceed `Prepared` (compared at gram precision). Only one log may exist per mess, date, and meal type.

**Analytics** (`GET /api/food-logs/analytics`) sums prepared/served/wasted across the filtered logs and applies the same formulas to the totals, returning `summary`, `byMeal`, and `byDate`.

Example: prepared 50 kg, served 42 kg, wasted 5 kg gives remaining 3 kg and a waste percentage of 10%.

## Installation and Local Setup

### Prerequisites

- **Node.js 24** (as set in `.nvmrc`) and npm 10 or newer
- **PostgreSQL 16**, either via Docker (recommended) or a local installation
- Git

The client and server tests and lint were exercised on Node 22 during documentation; `.nvmrc` specifies 24.

### Steps

```bash
# 1. Clone
git clone https://github.com/revanth526/Smart-Mess-Queue.git
cd Smart-Mess-Queue

# 2. Create environment file (the server loads .env from the repository root)
cp .env.example .env
# Edit .env: set unique JWT secrets and, ideally, ADMIN_EMAIL / ADMIN_PASSWORD

# 3. Start PostgreSQL (Docker) – skip if you use a local installation
docker compose up -d

# 4. Install dependencies for root, client, server and shared
npm run setup

# 5. Generate the Prisma client and apply migrations
npm run db:generate
npm run db:migrate

# 6. (Optional) Seed the development admin account
npm run db:seed
```

Windows users can alternatively use `scripts/setup-dev.ps1`.

**Using a local PostgreSQL instead of Docker:** create a database (for example `smart_mess_dev`) and set `DATABASE_URL` in `.env` accordingly.

On first use the API creates a default mess ("Central Dining Hall", capacity 500) with default breakfast, lunch, and dinner configurations if none exists.

## Environment Variables

The server reads `.env` from the **repository root**. Variables marked "not in `.env.example`" are used in source but absent from the template.

| Variable               | Purpose                                                                                                      | Example (development)                                          | Required                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- | --------------------------------------------------------- |
| `DATABASE_URL`         | PostgreSQL connection string                                                                                 | `postgresql://postgres:postgres@localhost:5432/smart_mess_dev` | Yes                                                       |
| `JWT_ACCESS_SECRET`    | Signs access tokens                                                                                          | `CHANGE_ME_access_secret_dev_only`                             | Yes in practice (source falls back to a weak dev default) |
| `JWT_REFRESH_SECRET`   | Defined in config; refresh tokens are random strings stored in the DB, so this value is not used for signing | `CHANGE_ME_refresh_secret_dev_only`                            | No effect currently                                       |
| `ACCESS_TOKEN_EXPIRY`  | Access token lifetime                                                                                        | `15m`                                                          | No (default `15m`)                                        |
| `REFRESH_TOKEN_EXPIRY` | Refresh token lifetime (`Nd`, `Nh`, `Nm`, `Ns`)                                                              | `7d`                                                           | No (default `7d`)                                         |
| `SERVER_PORT`          | API port                                                                                                     | `3000`                                                         | No (default `3000`)                                       |
| `NODE_ENV`             | `development`, `test`, or `production`                                                                       | `development`                                                  | No                                                        |
| `CLIENT_URL`           | Frontend origin used by CORS                                                                                 | `http://localhost:5173`                                        | No                                                        |
| `BCRYPT_ROUNDS`        | bcrypt cost factor                                                                                           | `12`                                                           | No (default `12`)                                         |
| `ADMIN_EMAIL`          | Email for the auto-provisioned admin (not in `.env.example`)                                                 | your own address                                               | Recommended                                               |
| `ADMIN_PASSWORD`       | Password for the auto-provisioned admin (not in `.env.example`)                                              | a strong unique password                                       | Recommended                                               |
| `COOKIE_SAME_SITE`     | Production refresh-cookie `sameSite` override (not in `.env.example`)                                        | `none`                                                         | No                                                        |
| `VITE_API_URL`         | Client API base URL, default `/api` (client build-time; not in `.env.example`)                               | `https://api.example.com/api`                                  | Needed when the API is on a different origin              |
| `VITE_SOCKET_URL`      | Client Socket.IO URL, default `window.location.origin` (not in `.env.example`)                               | `https://api.example.com`                                      | Needed when the API is on a different origin              |

> **Never commit `.env` or production credentials.** `.env` is git-ignored. Generate secrets with `openssl rand -base64 48`.

## Running the Application

```bash
npm run dev            # starts server and client together
npm run dev:server     # API only  (node --watch src/server.js)
npm run dev:client     # client only (vite)
```

| Service         | URL                                                                             |
| --------------- | ------------------------------------------------------------------------------- |
| Frontend (Vite) | http://localhost:5173                                                           |
| Backend API     | http://localhost:3000/api                                                       |
| Health check    | http://localhost:3000/api/health (returns `503` if the database is unreachable) |
| Prisma Studio   | `npm run db:studio`                                                             |

In development the Vite server proxies `/api` and `/socket.io` to `http://localhost:3000`.

Other scripts: `npm run lint`, `npm run format:check`, `npm run format`, `npm run build:client`, `npm run db:reset`.

## API Documentation

Base path: `/api`. Responses use `{ success, data }` or `{ success: false, error: { code, message } }`. Auth column: **Public**, **Auth** (any logged-in user), **Student**, **Admin**. Several routes have alias paths, listed in the notes. Endpoints were read from the route files; request/response bodies were summarized from validators and services, not executed against a running server.

### Authentication

| Method | Path             | Purpose                                                                                               | Auth            |
| ------ | ---------------- | ----------------------------------------------------------------------------------------------------- | --------------- |
| POST   | `/auth/register` | Register a student (`name`, `studentId` or `email`, `password`, optional `confirmPassword`, `rollNo`) | Public          |
| POST   | `/auth/login`    | Login with `studentId` or `email` plus `password`; returns user and access token, sets refresh cookie | Public          |
| POST   | `/auth/refresh`  | Rotate refresh token (cookie) and return a new access token                                           | Public (cookie) |
| POST   | `/auth/logout`   | Revoke refresh token and clear the cookie                                                             | Public          |
| GET    | `/auth/me`       | Current user profile                                                                                  | Auth            |

### Mess Management

| Method     | Path                                 | Purpose                                                                   | Auth  |
| ---------- | ------------------------------------ | ------------------------------------------------------------------------- | ----- |
| GET        | `/mess`                              | Current mess details                                                      | Auth  |
| GET        | `/mess/config`                       | Mess details with meal configurations                                     | Auth  |
| PATCH      | `/mess`, `/mess/:id`                 | Update mess                                                               | Admin |
| GET        | `/meal-configs`, `/meal-configs/:id` | List / get meal configurations                                            | Auth  |
| PATCH, PUT | `/meal-configs/:id`                  | Update a meal configuration (also `PUT /mess/config/meals/:mealConfigId`) | Admin |

### Menu Items (dish catalog)

| Method     | Path                             | Purpose                               | Auth  |
| ---------- | -------------------------------- | ------------------------------------- | ----- |
| GET        | `/menu-items`, `/menu-items/:id` | List / get items                      | Auth  |
| POST       | `/menu-items`                    | Create item                           | Admin |
| PATCH, PUT | `/menu-items/:id`                | Update item                           | Admin |
| PATCH      | `/menu-items/:id/status`         | Toggle availability                   | Admin |
| DELETE     | `/menu-items/:id`                | Delete (only if unused in past menus) | Admin |

### Menus and Time Slots

| Method | Path                                                          | Purpose                                                                           | Auth  |
| ------ | ------------------------------------------------------------- | --------------------------------------------------------------------------------- | ----- |
| GET    | `/menus`                                                      | List menus (`date`, `mealType` filters)                                           | Auth  |
| GET    | `/menus/:id`                                                  | Menu with dishes and slots                                                        | Auth  |
| POST   | `/menus`                                                      | Create daily menu with auto-generated slots (`date`, `mealType`, optional dishes) | Admin |
| DELETE | `/menus/:id`                                                  | Delete menu (blocked when bookings exist)                                         | Admin |
| POST   | `/menus/:id/dishes`, `/menus/:id/items`                       | Add dish                                                                          | Admin |
| DELETE | `/menus/:id/dishes/:dishId`, `/menus/:id/items/:itemId`       | Remove dish                                                                       | Admin |
| GET    | `/time-slots`                                                 | Slots for a menu                                                                  | Auth  |
| POST   | `/time-slots/generate`                                        | Generate slots for a menu                                                         | Admin |
| GET    | `/student/menus`, `/student/menus/:id`, `/student/time-slots` | Student aliases of the read endpoints above                                       | Auth  |

### Meal Booking

| Method | Path                                                          | Purpose                                                                                                 | Auth    |
| ------ | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------- |
| POST   | `/bookings` (alias `/student/bookings`)                       | Book a slot (`menuId`, `slotId`; other field-name variants are accepted)                                | Student |
| GET    | `/bookings` (alias `/student/bookings`)                       | List bookings (students see their own; admins see all); filters include `mealType`, `status`            | Auth    |
| GET    | `/bookings/:id` (alias `/student/bookings/:id`)               | Booking details                                                                                         | Auth    |
| PATCH  | `/bookings/:id/cancel` (alias `/student/bookings/:id/cancel`) | Cancel a booking (own booking, before cutoff)                                                           | Auth    |
| POST   | `/bookings/:id/check-in`                                      | Student check-in (several alias paths exist: `/checkin`, `/student/bookings/:id/check-in`, `/check-in`) | Student |

### Queue Management

| Method | Path                                                                                   | Purpose                                                        | Auth    |
| ------ | -------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------- |
| POST   | `/queue/check-in` (also `/queue/check-in/:id`, `/queue/checkin`, `/queue/checkin/:id`) | Check in with `bookingId`                                      | Student |
| GET    | `/queue/current`                                                                       | Live queue for a menu (`menuId`)                               | Auth    |
| GET    | `/queue/my`                                                                            | The student's own queue entry and position                     | Student |
| POST   | `/queue/walk-in`                                                                       | Add walk-in (`menuId`, optional `slotId`, `studentIdentifier`) | Admin   |
| POST   | `/queue/:id/mark-waiting`                                                              | `CHECKED_IN` → `WAITING` (own entry or admin)                  | Auth    |
| POST   | `/queue/:id/start-serving`                                                             | Start serving                                                  | Admin   |
| POST   | `/queue/:id/complete`                                                                  | Complete serving                                               | Admin   |
| POST   | `/queue/:id/no-show`                                                                   | Mark no-show                                                   | Admin   |

### Food Waste

Mounted at both `/food-logs` and `/food-waste`; every route requires an admin.

| Method     | Path                                                      | Purpose                                                                                                                  |
| ---------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| POST       | `/food-logs`                                              | Create log (`messId`, `date` `YYYY-MM-DD`, `mealType`, `preparedKg`, `servedKg`, `wastedKg`, optional `menuId`, `notes`) |
| GET        | `/food-logs`                                              | List logs (`date`, `startDate`, `endDate`, `mealType`, `messId`)                                                         |
| GET        | `/food-logs/analytics`                                    | Summary, by meal, by date                                                                                                |
| GET        | `/food-logs/:id`                                          | Single log                                                                                                               |
| PATCH, PUT | `/food-logs/:id`                                          | Update quantities or notes                                                                                               |
| DELETE     | `/food-logs/:id`                                          | Delete log                                                                                                               |
| GET        | `/analytics`, `/analytics/waste`, `/analytics/food-waste` | Aliases returning the analytics payload (Admin)                                                                          |

### Feedback

Mounted at `/feedback` and the aliases `/admin/feedback`, `/ratings`, `/reviews`, `/admin/reviews`, `/admin/ratings`.

| Method | Path                                       | Purpose                                                       | Auth    |
| ------ | ------------------------------------------ | ------------------------------------------------------------- | ------- |
| POST   | `/feedback`                                | Submit rating (1–5) and optional comment for a completed meal | Student |
| GET    | `/feedback/my`                             | Student's own feedback                                        | Student |
| GET    | `/feedback`                                | List all feedback (filters)                                   | Admin   |
| GET    | `/feedback/analytics`, `/feedback/summary` | Aggregate analytics                                           | Admin   |
| GET    | `/feedback/operational-metrics`            | Operational metrics                                           | Admin   |
| GET    | `/feedback/:id`                            | Single feedback (author or admin)                             | Auth    |
| PATCH  | `/feedback/:id`                            | Edit own feedback                                             | Student |
| DELETE | `/feedback/:id`                            | Delete (author) or moderate (admin)                           | Auth    |

### System

| Method | Path      | Purpose                             | Auth   |
| ------ | --------- | ----------------------------------- | ------ |
| GET    | `/health` | Liveness plus database connectivity | Public |

There are no dedicated "Students" or "Administration" route modules; student and admin capabilities are exposed through the role-guarded endpoints above.

## Testing

| Suite  | Framework                          | Location                                                                                              | Command               |
| ------ | ---------------------------------- | ----------------------------------------------------------------------------------------------------- | --------------------- |
| Client | Vitest 2 + Testing Library + jsdom | `client/src/__tests__/` (auth, booking, queue, admin, food waste, charts, feedback, app)              | `npm run test:client` |
| Server | Jest 29 + Supertest                | `server/src/__tests__/` (auth, auth stability, booking, queue, mess/menu, food log, feedback, health) | `npm run test:server` |
| Both   | n/a                                | n/a                                                                                                   | `npm test`            |

Server tests mock the repository layer (for example `jest.mock('../repositories/user.repository')`) but import the Prisma client enums, so run `npm run db:generate` first. No coverage configuration is present, and no coverage figures are claimed here. Lint and formatting: `npm run lint`, `npm run format:check`.

## Deployment

**Live application:** https://client-sooty-ten-21.vercel.app/login

- The **frontend** is hosted on Vercel. `client/vercel.json` rewrites all paths to `/index.html` so client-side routes (`/login`, `/student`, `/admin`) work on refresh.
- The client reads `VITE_API_URL` and `VITE_SOCKET_URL` at build time. For a deployment where the API is on a different origin, set both to the API's public URL.
- The repository contains **no deployment configuration for the backend**, and an independently hosted backend could not be verified from the repository, so none is claimed. If you host the API separately, provide `DATABASE_URL`, unique JWT secrets, `NODE_ENV=production`, `CLIENT_URL`, `ADMIN_EMAIL`/`ADMIN_PASSWORD`, and note that production cookies default to `secure` + `sameSite=none` for cross-origin use.
- The `server` build script is a no-op (the API runs directly on Node); start it with `npm start --prefix server`.

## Known Limitations and Future Improvements

**Observed in the current code (not yet addressed)**

- Rate limiting is not applied despite `express-rate-limit` being installed.
- CORS accepts all origins.
- The access token is stored in `localStorage`.
- The API operates on one default mess even though the schema supports many.
- Booking and check-in include a heuristic that compensates for slot times stored as IST wall-clock values with a UTC marker; storing slot times consistently would remove the need for it.
- `JWT_REFRESH_SECRET` is configured but unused.
- A fallback admin credential default exists in source.

**Ideas (planned, not implemented)**

- Rate limiting on auth routes and a strict CORS allow-list.
- Multi-mess support in the API and UI.
- Server test coverage reporting and CI (GitHub Actions) running lint and tests.
- Demand forecasting from booking and waste history to suggest preparation quantities.
- Notifications when a student's turn approaches.
- Exportable reports (CSV) for waste and feedback.

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-change`.
3. Make your changes, following the existing Prettier configuration.
4. Run `npm run lint`, `npm run format:check`, and `npm test`.
5. Commit with a clear message and open a pull request describing the change.

## License

No `LICENSE` file is present in this repository, so no open-source license is granted. Contact the repository owner before reusing the code.

## Author and Contact

Maintained by **[revanth526](https://github.com/revanth526)** on GitHub.
Project repository: https://github.com/revanth526/Smart-Mess-Queue
