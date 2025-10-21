import { getDb } from "@/lib/mongodb";
import { ensureBody, handle, serialize, toObjectId, HttpError } from "@/lib/api-helpers";
import { vehicleUpdateSchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handle(async () => {
    const { id } = await params;
    const db = await getDb();
    const collection = db.collection("vehicles");
    const vehicle = await collection.findOne({ _id: toObjectId(id, "vehicle") });

    if (!vehicle) {
      throw new HttpError(404, "Vehicle not found");
    }

    return { data: serialize(vehicle) };
  });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handle(async () => {
    const { id } = await params;
    const payload = await ensureBody(request);
    const data = vehicleUpdateSchema.parse(payload);

    const db = await getDb();
    const collection = db.collection("vehicles");
    const objectId = toObjectId(id, "vehicle");

    // First check if the vehicle exists
    const existingVehicle = await collection.findOne({ _id: objectId });
    if (!existingVehicle) {
      throw new HttpError(404, "Vehicle not found");
    }

    // Perform the update using updateOne + findOne approach
    const updateResult = await collection.updateOne(
      { _id: objectId },
      { $set: { ...data, updatedAt: new Date() } },
    );

    if (updateResult.matchedCount === 0) {
      throw new HttpError(404, "Vehicle not found during update");
    }

    // Get the updated vehicle
    const updatedVehicle = await collection.findOne({ _id: objectId });
    if (!updatedVehicle) {
      throw new HttpError(404, "Vehicle not found after update");
    }

    return { data: serialize(updatedVehicle) };
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handle(async () => {
    const { id } = await params;
    const db = await getDb();
    const collection = db.collection("vehicles");
    const { deletedCount } = await collection.deleteOne({
      _id: toObjectId(id, "vehicle"),
    });

    if (!deletedCount) {
      throw new HttpError(404, "Vehicle not found");
    }

    return { message: "Vehicle removed" };
  });
}
