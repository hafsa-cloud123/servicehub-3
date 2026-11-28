# ServiceHub – Local Service Booking Platform

A full-stack MERN (MongoDB, Express, React, Node.js) web application where customers discover and book local service providers (electrician, plumber, home tutor, salon, mechanic and similar) and providers manage their services and bookings.

Built as the Month 3 industry project of the **AUREX Full-Stack Engineering Internship**.

> **Project status:** Week 3 complete – login with JWT and role-based access control, the slot-based booking workflow, reviews, role dashboards and API tests. Deployment and final documentation come in Week 4.

---

## Table of Contents

1. [Problem Statement](#problem-statement)
2. [User Roles](#user-roles)
3. [Features](#features)
4. [Tech Stack](#tech-stack)
5. [System Architecture](#system-architecture)
6. [Database Design](#database-design)
7. [API Overview](#api-overview)
8. [Security](#security)
9. [Testing](#testing)
10. [Screenshots](#screenshots)
11. [Repository Structure](#repository-structure)
12. [Setup Instructions](#setup-instructions)
13. [Development Plan](#development-plan)
14. [Live Links](#live-links)
15. [Author](#author)

---

## Problem Statement

Most people find local service providers through word of mouth, WhatsApp groups or phone calls. Customers cannot easily compare services, prices and reviews. Time slots are agreed informally, so double bookings and no-shows are common. Providers have no single place to manage their schedule and build a reputation.

ServiceHub gives customers a searchable catalogue with real-time slot availability, gives providers a dashboard to manage services and booking requests, and gives admins control over the platform.

## User Roles

| Role | What they can do |
| --- | --- |
| Customer | Browse and search services, see free slots, book and cancel, review a completed booking, edit profile |
| Provider | Create, edit and delete own services, set working days and hours, confirm, reject or complete booking requests |
| Admin | Dashboard statistics, manage users (activate or deactivate), manage categories, view all bookings, remove reviews |

Anyone can register as a customer or a provider. Admin accounts are created by the seed script only.

## Features

- **Authentication:** register and log in with bcrypt-hashed passwords and JWT tokens; the session survives a page refresh
- **Role-based access control:** every protected route is checked on the backend, and the frontend hides or blocks pages by role
- **Service catalogue:** search, category, city and price filters, sorting and pagination
- **Booking workflow:** choose a date, see available slots, send a request; the provider confirms, rejects or completes it; the customer can cancel
- **Business rules:** no past dates, working days and hours respected, no overlapping bookings for a provider or a customer, no double booking even when two customers click at the same moment, price saved with the booking
- **Reviews:** star rating and comment after a completed booking; the average rating is calculated automatically
- **Dashboards:** customer bookings, provider requests and services, admin statistics, users and bookings
- **Quality:** validation on frontend and backend, one consistent error format, loading, error, empty and success states, responsive design

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, React Router, Axios, Context API |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose, MongoDB Atlas |
| Security | bcryptjs, jsonwebtoken (JWT), helmet, CORS, express-validator |
| Testing | Postman collection, Node API test script |
| Deployment (Week 4) | Vercel (frontend), Render or Railway (backend) |

## System Architecture

The React frontend talks to the Express REST API over HTTPS using JSON. The API talks to MongoDB through Mongoose. Every protected request passes through authentication, the role check, validation and the controller before it reaches the database.

![System architecture](docs/images/architecture.png)

## Database Design

Five collections: **users**, **categories**, **services**, **bookings** and **reviews**.

![Database relationships](docs/images/er.png)

- References (ObjectId) are used instead of embedding, because bookings and reviews grow without limit.
- The service price is copied into each booking, so later price changes do not affect old bookings.
- A unique partial index on bookings (provider, date, timeSlot for pending or confirmed bookings) prevents double booking at database level.

## API Overview

All 28 planned endpoints are implemented. Full details, rules and examples are in [`docs/API.md`](docs/API.md).

| Module | Endpoints |
| --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Users | `PUT /users/me`, `GET /users` (admin), `PATCH /users/:id/status` (admin) |
| Categories | `GET /categories`, `POST`, `PUT /:id`, `DELETE /:id` (admin) |
| Services | `GET /services`, `GET /services/my`, `GET /services/:id`, `GET /services/:id/slots`, `GET /services/:id/reviews`, `POST`, `PUT /:id`, `DELETE /:id` |
| Bookings | `POST /bookings`, `GET /bookings/my`, `GET /bookings/provider`, `GET /bookings` (admin), `GET /bookings/:id`, `PATCH /bookings/:id/status`, `PATCH /bookings/:id/cancel` |
| Reviews | `POST /reviews`, `DELETE /reviews/:id` (admin) |
| Admin | `GET /admin/stats` |

## Security

- Passwords are hashed with **bcrypt** and never returned by the API
- **JWT** tokens expire automatically; the secret is only in `.env`
- **RBAC middleware** (`protect`, `authorize`) on every protected route, plus ownership checks inside the controllers
- The user and role are loaded from the database on every request, so a deactivated account is blocked at once
- Generic login error message, validation of every input, protection against NoSQL injection through type checks
- `helmet` headers, CORS restricted to the frontend address, 1 MB body limit
- `.env` is excluded by `.gitignore`; `.env.example` lists variable names only

## Testing

- **Postman:** `docs/postman/` contains a collection with 95 requests (success, invalid, unauthorized and forbidden cases) and an environment file
- **Automated API script:** `npm run test:api` in the backend folder runs 176 checks
- **Manual checklist** for the frontend

Details and instructions are in [`docs/TESTING.md`](docs/TESTING.md).

## Screenshots

| Booking panel | My bookings |
| --- | --- |
| ![Booking panel](docs/screenshots/w3-02-booking-panel.png) | ![My bookings](docs/screenshots/w3-03-my-bookings.png) |

| Provider requests | Admin dashboard |
| --- | --- |
| ![Provider requests](docs/screenshots/w3-04-provider-requests.png) | ![Admin dashboard](docs/screenshots/w3-06-admin-dashboard.png) |

More screenshots are in `docs/screenshots/`.

## Repository Structure

```
servicehub-fullstack/
├── backend/
│   ├── config/         database connection
│   ├── controllers/    auth, user, category, service, booking, review, admin
│   ├── middleware/     auth (protect, authorize), validate, notFound, errorHandler
│   ├── models/         User, Category, Service, Booking, Review
│   ├── routes/         URL to controller mapping with validation rules
│   ├── tests/          api.test.js (automated API checks)
│   ├── utils/          AppError, token, time, slots, rating, seed script
│   ├── app.js          Express app setup
│   └── server.js       starts the server
├── frontend/
│   └── src/
│       ├── components/ Navbar, ProtectedRoute, BookingPanel, BookingCard, ReviewForm ...
│       ├── context/    AuthContext
│       ├── hooks/      useAuth, useFetch, useFlash
│       ├── pages/      public, customer, provider and admin pages
│       ├── services/   api.js (Axios with token handling)
│       └── utils/      formatting helpers
├── docs/               planning document, diagrams, API docs, testing guide, Postman files, screenshots
├── README.md
└── .gitignore
```

## Setup Instructions

**You need:** Node.js 22 LTS or newer (https://nodejs.org; 20.19 also works), Git, and a MongoDB database (MongoDB Atlas free tier or local MongoDB). See [`docs/MONGODB_ATLAS_GUIDE.md`](docs/MONGODB_ATLAS_GUIDE.md).

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env        # on Windows: copy .env.example .env
```

Open `backend/.env` and set:

1. `MONGO_URI` to your own MongoDB connection string
2. `JWT_SECRET` to a long random value. You can generate one with:

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

Then:

```bash
npm run seed                # adds demo categories, services, bookings and users
npm run dev                 # starts the API on http://localhost:5000
```

Open http://localhost:5000/api/health. You should see `"ServiceHub API is running"`. The server will not start if `JWT_SECRET` is missing.

### 2. Frontend

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env        # on Windows: copy .env.example .env
npm run dev                 # starts the app on http://localhost:5173
```

### Environment variables

Real values are never committed. `.env` is listed in `.gitignore`.

| File | Variable | Meaning |
| --- | --- | --- |
| backend/.env | `PORT` | API port (default 5000) |
| backend/.env | `MONGO_URI` | MongoDB connection string |
| backend/.env | `JWT_SECRET` | Secret that signs login tokens (required) |
| backend/.env | `JWT_EXPIRES_IN` | Token lifetime, for example `7d` |
| backend/.env | `CLIENT_URL` | Frontend address allowed by CORS (default http://localhost:5173) |
| backend/.env | `APP_TIMEZONE` | Time zone for "today" in booking rules (default Asia/Karachi) |
| backend/.env | `NODE_ENV` | `development` or `production` |
| backend/.env | `SEED_PASSWORD` | Password for the demo accounts created by the seed script |
| frontend/.env | `VITE_API_URL` | Backend address (default http://localhost:5000/api) |

### Demo accounts

`npm run seed` creates these accounts with the password from `SEED_PASSWORD` (default `Password123`):

| Role | Email |
| --- | --- |
| Admin | `admin@servicehub.test` |
| Provider | `provider@servicehub.test` and `provider2@servicehub.test` |
| Customer | `customer@servicehub.test` |

The login page has buttons that fill these in. **The seed script deletes existing data, so use it only on a development database.**

## Development Plan

| Week | Focus | Status |
| --- | --- | --- |
| Week 1 | Planning and architecture: requirements, diagrams, database schema, API list, UI flow, repository setup | Done |
| Week 2 | Full-stack core: Express server, MongoDB models, React app with routing and API integration | Done |
| Week 3 | Authentication, RBAC, booking business logic, reviews, dashboards, API testing | Done |
| Week 4 | Deployment, final documentation and demo | Planned |

See [`docs/WEEK3_SUBMISSION.md`](docs/WEEK3_SUBMISSION.md) for the completed features and known issues.

## Live Links

| | URL |
| --- | --- |
| Frontend (Vercel) | Coming in Week 4 |
| Backend API (Render/Railway) | Coming in Week 4 |

## Author

Hafsa Mudassar
AUREX Full-Stack Engineering Intern
GitHub: https://github.com/hafsa-cloud123
