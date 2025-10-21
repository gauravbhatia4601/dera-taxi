import type { DriverDocument } from "@/lib/types";
import { driverSchema } from "@/lib/schemas";
import { getDb } from "@/lib/mongodb";
import { ensureBody, handle, serialize, toObjectId } from "@/lib/api-helpers";
import type { WithId } from "mongodb";

export const dynamic = "force-dynamic";

const mapDriver = (doc: WithId<DriverDocument>) => ({
  ...serialize(doc),
  assignedVehicleIds: doc.assignedVehicleIds.map((id) => id.toHexString()),
});

export async function GET(request: Request) {
  return handle(async () => {
    const db = await getDb();
    const collection = db.collection<DriverDocument>("drivers");
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");

    const filter: Record<string, unknown> = {};
    if (status) {
      filter.status = status;
    }

    const drivers = await collection
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();

    return { data: drivers.map(mapDriver) };
  });
}

export async function POST(request: Request) {
  return handle(async () => {
    const payload = await ensureBody(request);
    const data = driverSchema.parse(payload);

    const now = new Date();
    const doc: DriverDocument = {
      ...data,
      assignedVehicleIds: data.assignedVehicleIds.map((id) => toObjectId(id, "vehicle")),
      createdAt: now,
      updatedAt: now,
    };

    const db = await getDb();
    const collection = db.collection<DriverDocument>("drivers");
    const { insertedId } = await collection.insertOne(doc);

    return { data: mapDriver({ _id: insertedId, ...doc }) };
  });
}
