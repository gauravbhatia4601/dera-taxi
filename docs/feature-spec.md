# Platform Feature Blueprint

This document captures the core workflows and support tooling required to operate the Dera Taxi fleet at scale. Requirements are prioritized around keeping vehicles compliant, drivers productive, passengers satisfied, and revenue predictable for the business.

## Vehicle Management
- Maintain full CRUD for vehicles with fields: make/model, registration number, registration/insurance documents (file upload + expiry reminders), seat count, gasoline or EV type, colour, vehicle image, per-kilometre fare in INR, and operational status (active, maintenance, retired).
- Track compliance metadata: PUCC, fitness certificate, insurance renewal dates, GPS device identifiers, and last service mileage with automated alerts.
- Support batch import/export (CSV) for onboarding or audits and allow tagging (e.g. sedan, SUV, premium) for pricing tiers.

## Driver Operations
- CRUD for driver records with name, license number, license scans, profile photo, ID proof, address, and employment status.
- Optionally assign a primary vehicle or a pool of eligible vehicles; enforce checks to prevent double-booking vehicles/hours.
- Store onboarding checkpoints (background verification, training completion, contract acceptance) and track ratings or incident reports logged post-ride.

## Route Catalogue
- CRUD for routes capturing origin (A), destination (B), canonical distance (km), estimated duration, toll information, and preferred stopovers.
- Allow dynamic pricing modifiers on specific routes (e.g. airport surcharge) and maintain historical revisions for auditing.

## Booking Lifecycle
- Create bookings referencing driver, vehicle, route, customer info, passenger count, pickup date/time, and special instructions.
- Support status transitions: pending → confirmed → en route → completed → cancelled/no-show with change logs.
- Permit fare adjustments when passengers alter routes mid-journey; capture approval reason, updated distance, and surcharges/discounts.
- Attach digital receipts, collect customer feedback, and flag follow-up tasks (lost & found, disputes).

## Customer Management
- Auto-generate a deduplicated customer directory from completed bookings with contact details, ride history, and preferences.
- Segment customers (corporate, VIP, recurring, first-time) and track loyalty metrics such as total spend, last ride, and referral source.

## Sales, Accounting & Analytics
- Produce invoices for corporate accounts, aggregate driver payouts, and reconcile daily cash/UPI/card collections.
- Maintain a pricing rule engine (base fare, per km, peak multiplier, promo codes) and archive rate card changes.
- Generate dashboards for revenue, occupancy, cancellation rate, average ride value, and outstanding dues.
- Export financial data in CSV/Excel and integrate with accounting suites (e.g. Tally, Zoho Books) via API webhooks.
- Manage tax components (GST slabs), trip-wise input credits, and quarterly compliance reports.

## Operational Extensions
- Scheduling calendar for vehicle maintenance and driver shifts with reminders.
- Notification service for SMS/email updates to drivers and customers across key booking events.
- Role-based access control for dispatchers, accountants, and admins with activity logs.
- Audit trail on all CRUD actions and secure document storage with expiry alerts to avoid compliance lapses.

These capabilities should be delivered incrementally, starting with CRUD foundations, followed by automation, analytics, and integrations that unlock operational efficiency for the taxi business.
