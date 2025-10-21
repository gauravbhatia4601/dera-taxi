# Database Scripts

This directory contains scripts for managing the MongoDB database.

## Scripts

### `create-admin-user.ts`
Creates or resets the admin user in the database with a default password.

**Usage:**
```bash
npm run create:admin
```

**Default Credentials:**
- Email: `admin@derataxi.com`
- Password: `Admin@123`

**Important:** Always change the default password after first login!

**Features:**
- Creates a new admin user if one doesn't exist
- Resets the password and reactivates the account if the user already exists
- Passwords are securely hashed using bcrypt
- Automatically creates a unique index on the email field

### `seed-db.ts`
Seeds the database with sample data including vehicles, drivers, routes, and bookings.

**Usage:**
```bash
# Using environment variables from .env.local
npm run seed

# Using explicit environment variables
npm run seed:dev
```

### `test-connection.ts`
Tests the MongoDB connection and displays database statistics.

**Usage:**
```bash
# Using environment variables from .env.local
npm run test:db

# Using explicit environment variables
npm run test:db:dev
```

## Environment Variables

The scripts use the following environment variables:

- `MONGODB_URI`: MongoDB connection string (default: `mongodb://localhost:27017`)
- `MONGODB_DB`: Database name (default: `dera_taxi`)

## Sample Data

The seeding script creates:

- **1 Admin User**: Default admin account (via `create-admin-user.ts`)
- **3 Vehicles**: Toyota Innova Crysta, Maruti Swift Dzire, Honda City
- **3 Drivers**: Rajesh Kumar, Priya Sharma, Amit Singh
- **4 Routes**: Airport to City Center, City Center to IT Hub, Airport to IT Hub, City Center to Railway Station
- **2 Bookings**: Sample confirmed and pending bookings

## Prerequisites

1. MongoDB server running on localhost:27017 (or your configured URI)
2. Node.js dependencies installed (`npm install`)
3. tsx package for running TypeScript files

## Notes

- The seeding script will clear existing data before inserting new data
- All timestamps are set to the current time when the script runs
- Vehicle assignments to drivers are done cyclically
- Sample data includes realistic Indian vehicle registrations and phone numbers
