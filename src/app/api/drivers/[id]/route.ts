import type { DriverDocument } from "@/lib/types";
import { driverUpdateSchema } from "@/lib/schemas";
import { getDb } from "@/lib/mongodb";
import {
  ensureBody,
  handle,
  serialize,
  toObjectId,
  HttpError,
} from "@/lib/api-helpers";
import type { WithId } from "mongodb";

export const dynamic = "force-dynamic";

const mapDriver = (doc: WithId<DriverDocument>) => ({
  ...serialize(doc),
  assignedVehicleIds: doc.assignedVehicleIds.map((id) => id.toHexString()),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handle(async () => {
    const { id } = await params;
    const db = await getDb();
    const collection = db.collection<DriverDocument>("drivers");
    const driver = await collection.findOne({ _id: toObjectId(id, "driver") });

    if (!driver) {
      throw new HttpError(404, "Driver not found");
    }

    return { data: mapDriver(driver) };
  });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handle(async () => {
    const { id } = await params;
    const payload = await ensureBody(request);
    const data = driverUpdateSchema.parse(payload);

    const update: Partial<DriverDocument> & { updatedAt: Date } = {
      ...data,
      updatedAt: new Date(),
    };

    if (data.assignedVehicleIds) {
      update.assignedVehicleIds = data.assignedVehicleIds.map((vehicleId) => toObjectId(vehicleId, "vehicle"));
    }

    const db = await getDb();
    const collection = db.collection<DriverDocument>("drivers");
    const objectId = toObjectId(id, "driver");

    // First check if the driver exists
    const existingDriver = await collection.findOne({ _id: objectId });
    if (!existingDriver) {
      throw new HttpError(404, "Driver not found");
    }

    // Perform the update using updateOne + findOne approach
    const updateResult = await collection.updateOne(
      { _id: objectId },
      { $set: update },
    );

    if (updateResult.matchedCount === 0) {
      throw new HttpError(404, "Driver not found during update");
    }

    // Get the updated driver
    const updatedDriver = await collection.findOne({ _id: objectId });
    if (!updatedDriver) {
      throw new HttpError(404, "Driver not found after update");
    }

    return { data: mapDriver(updatedDriver) };
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handle(async () => {
    const { id } = await params;
    const db = await getDb();
    const collection = db.collection("drivers");
    const { deletedCount } = await collection.deleteOne({
      _id: toObjectId(id, "driver"),
    });

    if (!deletedCount) {
      throw new HttpError(404, "Driver not found");
    }

    return { message: "Driver removed" };
  });
}
