import { getDb } from "@/lib/mongodb";
import { ensureBody, handle, serialize, toObjectId, HttpError } from "@/lib/api-helpers";
import { routeUpdateSchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handle(async () => {
    const { id } = await params;
    const db = await getDb();
    const collection = db.collection("routes");
    const route = await collection.findOne({ _id: toObjectId(id, "route") });

    if (!route) {
      throw new HttpError(404, "Route not found");
    }

    return { data: serialize(route) };
  });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handle(async () => {
    const { id } = await params;
    const payload = await ensureBody(request);
    const data = routeUpdateSchema.parse(payload);

    const db = await getDb();
    const collection = db.collection("routes");
    const objectId = toObjectId(id, "route");

    // First check if the route exists
    const existingRoute = await collection.findOne({ _id: objectId });
    if (!existingRoute) {
      throw new HttpError(404, "Route not found");
    }

    // Perform the update using updateOne + findOne approach
    const updateResult = await collection.updateOne(
      { _id: objectId },
      { $set: { ...data, updatedAt: new Date() } },
    );

    if (updateResult.matchedCount === 0) {
      throw new HttpError(404, "Route not found during update");
    }

    // Get the updated route
    const updatedRoute = await collection.findOne({ _id: objectId });
    if (!updatedRoute) {
      throw new HttpError(404, "Route not found after update");
    }

    return { data: serialize(updatedRoute) };
  });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return handle(async () => {
    const { id } = await params;
    const db = await getDb();
    const collection = db.collection("routes");
    const { deletedCount } = await collection.deleteOne({
      _id: toObjectId(id, "route"),
    });

    if (!deletedCount) {
      throw new HttpError(404, "Route not found");
    }

    return { message: "Route removed" };
  });
}
