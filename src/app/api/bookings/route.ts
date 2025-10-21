import type { BookingDocument } from "@/lib/types";
import { bookingSchema } from "@/lib/schemas";
import { getDb } from "@/lib/mongodb";
import {
  ensureBody,
  handle,
  stringifyId,
  HttpError,
  toObjectId,
  serialize,
} from "@/lib/api-helpers";
import type { WithId } from "mongodb";

export const dynamic = "force-dynamic";

const mapBooking = (doc: WithId<BookingDocument>) => ({
  ...serialize(doc),
  driverId: stringifyId(doc.driverId),
  vehicleId: stringifyId(doc.vehicleId),
  routeId: stringifyId(doc.routeId),
  scheduledFor: doc.scheduledFor.toISOString(),
  createdAt: doc.createdAt.toISOString(),
  updatedAt: doc.updatedAt.toISOString(),
});

const parseDateParam = (value: string | null, label: string): Date | undefined => {
  if (!value) {
    return undefined;
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new HttpError(400, `${label} must be a valid ISO date string`);
  }
  return date;
};

export async function GET(request: Request) {
  return handle(async () => {
    const db = await getDb();
    const collection = db.collection<BookingDocument>("bookings");
    const { searchParams } = new URL(request.url);

    const filter: Record<string, unknown> = {};

    const status = searchParams.get("status");
    if (status) {
      filter.status = status;
    }

    const driverId = searchParams.get("driverId");
    if (driverId) {
      filter.driverId = toObjectId(driverId, "driver");
    }

    const vehicleId = searchParams.get("vehicleId");
    if (vehicleId) {
      filter.vehicleId = toObjectId(vehicleId, "vehicle");
    }

    const customerPhone = searchParams.get("customerPhone");
    if (customerPhone) {
      filter["customer.phone"] = customerPhone;
    }

    const from = parseDateParam(searchParams.get("from"), "from");
    const to = parseDateParam(searchParams.get("to"), "to");
    if (from || to) {
      filter.scheduledFor = {
        ...(from ? { $gte: from } : {}),
        ...(to ? { $lte: to } : {}),
      };
    }

    const bookings = await collection
      .find(filter)
      .sort({ scheduledFor: -1, createdAt: -1 })
      .toArray();

    return { data: bookings.map(mapBooking) };
  });
}

export async function POST(request: Request) {
  return handle(async () => {
    const payload = await ensureBody(request);
    const data = bookingSchema.parse(payload);

    const db = await getDb();

    const driverId = toObjectId(data.driverId, "driver");
    const vehicleId = toObjectId(data.vehicleId, "vehicle");
    const routeId = toObjectId(data.routeId, "route");

    const [driverExists, vehicleExists, routeExists] = await Promise.all([
      db.collection("drivers").countDocuments({ _id: driverId }, { limit: 1 }),
      db.collection("vehicles").countDocuments({ _id: vehicleId }, { limit: 1 }),
      db.collection("routes").countDocuments({ _id: routeId }, { limit: 1 }),
    ]);

    if (!driverExists) {
      throw new HttpError(400, "Driver not found");
    }
    if (!vehicleExists) {
      throw new HttpError(400, "Vehicle not found");
    }
    if (!routeExists) {
      throw new HttpError(400, "Route not found");
    }

    const now = new Date();
    const scheduledFor = new Date(data.scheduledFor);
    const doc: BookingDocument = {
      ...data,
      driverId,
      vehicleId,
      routeId,
      scheduledFor,
      createdAt: now,
      updatedAt: now,
    };

    const collection = db.collection<BookingDocument>("bookings");
    const { insertedId } = await collection.insertOne(doc);

    return { data: mapBooking({ _id: insertedId, ...doc }) };
  });
}
