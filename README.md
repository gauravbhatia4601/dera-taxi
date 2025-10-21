# Dera Taxi Web

Next.js 15 App Router workspace for the Dera Taxi platform. The app ships with Tailwind CSS 4 preview, TypeScript, MongoDB Atlas connectivity, JWT-protected admin access, and an end-to-end fleet management UI.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy the environment template and add your secrets:
   ```bash
   cp .env.local.example .env.local
   ```
3. Populate `.env.local` with:
   - `MONGODB_URI` (Atlas SRV string)
   - `MONGODB_DB` (optional database name, defaults to `dera_taxi`)
   - `JWT_SECRET` (strong random value for signing cookies)
4. Create the admin user in the database:
   ```bash
   npm run create:admin
   ```
   This will create an admin user with:
   - Email: `admin@derataxi.com`
   - Password: `Admin@123`
   
   **Important:** Change this password after your first login!
5. Launch the development server:
   ```bash
   npm run dev
   ```
6. Visit [http://localhost:3000/login](http://localhost:3000/login) and sign in using the admin credentials. You will be redirected to the dashboard after authentication.

## Web Modules

- **Dashboard** – `/dashboard` highlights KPIs and quick links into operations.
- **Vehicles** – `/vehicles` supports full CRUD, document links, pricing bands, and maintenance metadata.
- **Drivers** – `/drivers` captures KYC artefacts, onboarding checkpoints, and vehicle assignments.
- **Routes** – `/routes` maintains A→B definitions with distance, tolls, and pricing modifiers.
- **Bookings** – `/bookings` creates rides, adjusts fares, changes lifecycle status, and reconciles payments.
- **Customers** – `/customers` aggregates riders from booking history with spend, last ride, and segment insights.

UI state mutates via the corresponding `/api/*` endpoints, so any change is persisted to MongoDB in real time.

## Authentication

- Authentication is cookie-based via JWT tokens issued on `/api/auth/login`.
- User credentials are stored in MongoDB with bcrypt-hashed passwords for security.
- The system includes a User model with fields: email, passwordHash, name, role, status, and timestamps.
- Protected routes (UI + API) are guarded by middleware; unauthenticated users are redirected to `/login`.
- `/api/auth/logout` clears the session cookie and returns the user to the login screen.
- Use `npm run create:admin` to create or reset the admin user credentials.

## API Overview

All endpoints live under `/api/*` and use JSON. The examples below assume you are running locally at `http://localhost:3000`.

### Vehicles
- `GET /api/vehicles` – list vehicles; filter with `?status=maintenance`.
- `POST /api/vehicles` – create a vehicle.
- `GET /api/vehicles/:id`, `PUT /api/vehicles/:id`, `DELETE /api/vehicles/:id`.

Payload example:
```json
{
  "name": "Toyota Innova 2023",
  "registrationNumber": "DL01AB1234",
  "seatCount": 7,
  "fuelType": "diesel",
  "color": "Pearl White",
  "pricePerKmInr": 18.5,
  "insuranceDocument": { "url": "https://files/insurance.pdf", "expiresOn": "2025-02-01T00:00:00.000Z" },
  "registrationDocument": { "url": "https://files/rc.pdf" },
  "vehicleImageUrl": "https://images/cars/innova.jpg"
}
```

### Drivers
- `GET /api/drivers` – list drivers, filter by `status`.
- `POST /api/drivers` – create a driver profile (optionally assign vehicle IDs).
- `GET /api/drivers/:id`, `PUT /api/drivers/:id`, `DELETE /api/drivers/:id`.

### Routes
- `GET /api/routes` – catalogue available routes.
- `POST /api/routes` – define a new route with distance, toll and pricing modifiers.
- `GET /api/routes/:id`, `PUT /api/routes/:id`, `DELETE /api/routes/:id`.

### Bookings
- `GET /api/bookings` – query rides by status, driver, vehicle, customer phone, or date range (`from`/`to`).
- `POST /api/bookings` – create a booking referencing driver, vehicle, route and customer data.
- `GET /api/bookings/:id`, `PUT /api/bookings/:id`, `DELETE /api/bookings/:id`.

Bookings track price adjustments, payment status, and support status transitions (`pending`, `confirmed`, `en_route`, `completed`, `cancelled`, `no_show`).

### Customers
- `GET /api/customers` – derived customer directory aggregated from bookings. Use `?minBookings=5` to highlight frequent riders.

## Project Structure

- `src/app` – App Router routes and layouts (UI + API handlers).
  - `(auth)` – unauthenticated login routes.
  - `(dashboard)` – protected control center pages.
- `src/lib` – shared utilities (`mongodb`, validation schemas, API helpers, auth helpers, client fetch utilities).
- `src/components` – layout, navigation, and session components.
- `docs/feature-spec.md` – end-to-end business requirements for the fleet platform.
- `public` – static assets.

Deploy via Vercel or your preferred Node.js host after configuring the required environment variables.
