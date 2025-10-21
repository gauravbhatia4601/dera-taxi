import type { BookingDocument } from "@/lib/types";
import { bookingUpdateSchema } from "@/lib/schemas";
import { getDb } from "@/lib/mongodb";
import {
  ensureBody,
  handle,
  stringifyId,
  HttpError,
  toObjectId,
  serialize,
} from "@/lib/api-helpers";
import type { Db, WithId } from "mongodb";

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

const ensureReferenceExists = async (
  db: Db,
  collection: "drivers" | "vehicles" | "routes",
  id: string,
) => {
  const resource = collection.slice(0, -1);
  const objectId = toObjectId(id, resource);
  const exists = await db.collection(collection).countDocuments({ _id: objectId }, { limit: 1 });
  if (!exists) {
    throw new HttpError(400, `${resource} not found`);
  }
  return objectId;
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handle(async () => {
    const { id } = await params;
    const db = await getDb();
    const collection = db.collection<BookingDocument>("bookings");
    const booking = await collection.findOne({ _id: toObjectId(id, "booking") });

    if (!booking) {
      throw new HttpError(404, "Booking not found");
    }

    return { data: mapBooking(booking) };
  });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handle(async () => {
    const { id } = await params;
    const payload = await ensureBody(request);
    const data = bookingUpdateSchema.parse(payload);

    const db = await getDb();
    const update: Partial<BookingDocument> & { updatedAt: Date } = {
      ...data,
      updatedAt: new Date(),
    };

    if (data.driverId) {
      update.driverId = await ensureReferenceExists(db, "drivers", data.driverId);
    }

    if (data.vehicleId) {
      update.vehicleId = await ensureReferenceExists(db, "vehicles", data.vehicleId);
    }

    if (data.routeId) {
      update.routeId = await ensureReferenceExists(db, "routes", data.routeId);
    }

    if (data.scheduledFor) {
      const date = new Date(data.scheduledFor);
      if (Number.isNaN(date.getTime())) {
        throw new HttpError(400, "scheduledFor must be a valid ISO date string");
      }
      update.scheduledFor = date;
    }

    const collection = db.collection<BookingDocument>("bookings");
    const objectId = toObjectId(id, "booking");

    // First check if the booking exists
    const existingBooking = await collection.findOne({ _id: objectId });
    if (!existingBooking) {
      throw new HttpError(404, "Booking not found");
    }

    // Perform the update using updateOne + findOne approach
    const updateResult = await collection.updateOne(
      { _id: objectId },
      { $set: update },
    );

    if (updateResult.matchedCount === 0) {
      throw new HttpError(404, "Booking not found during update");
    }

    // Get the updated booking
    const updatedBooking = await collection.findOne({ _id: objectId });
    if (!updatedBooking) {
      throw new HttpError(404, "Booking not found after update");
    }

    return { data: mapBooking(updatedBooking) };
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handle(async () => {
    const { id } = await params;
    const db = await getDb();
    const collection = db.collection("bookings");
    const { deletedCount } = await collection.deleteOne({
      _id: toObjectId(id, "booking"),
    });

    if (!deletedCount) {
      throw new HttpError(404, "Booking not found");
    }

    return { message: "Booking removed" };
  });
}
