import { getDb } from "@/lib/mongodb";
import { ensureBody, handle, serialize } from "@/lib/api-helpers";
import { vehicleSchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return handle(async () => {
    const db = await getDb();
    const collection = db.collection("vehicles");
    const { searchParams } = new URL(request.url);

    const filter: Record<string, unknown> = {};
    const status = searchParams.get("status");
    if (status) {
      filter.status = status;
    }

    const vehicles = await collection
      .find(filter)
      .sort({ createdAt: -1 })
      .toArray();

    return { data: vehicles.map(serialize) };
  });
}

export async function POST(request: Request) {
  return handle(async () => {
    const payload = await ensureBody(request);
    const data = vehicleSchema.parse(payload);

    const now = new Date();
    const doc = {
      ...data,
      createdAt: now,
      updatedAt: now,
    };

    const db = await getDb();
    const collection = db.collection("vehicles");
    const { insertedId } = await collection.insertOne(doc);

    return { data: serialize({ _id: insertedId, ...doc }) };
  });
}
