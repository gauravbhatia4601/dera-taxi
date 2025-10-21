import { randomUUID } from "crypto";
import { getDb } from "@/lib/mongodb";
import { handle } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return handle(async () => {
    const db = await getDb();
    const { searchParams } = new URL(request.url);
    const minBookings = Number(searchParams.get("minBookings") ?? 0);

    const pipeline: Record<string, unknown>[] = [
      {
        $group: {
          _id: {
            phone: "$customer.phone",
            email: "$customer.email",
          },
          name: { $first: "$customer.name" },
          phone: { $first: "$customer.phone" },
          email: { $first: "$customer.email" },
          company: { $first: "$customer.company" },
          notes: { $first: "$customer.notes" },
          lastRideAt: { $max: "$scheduledFor" },
          totalSpendInr: { $sum: "$priceInr" },
          bookingCount: { $sum: 1 },
          lastStatus: { $last: "$status" },
        },
      },
    ];

    if (minBookings > 1) {
      pipeline.push({ $match: { bookingCount: { $gte: minBookings } } });
    }

    pipeline.push(
      {
        $project: {
          _id: 0,
          uniqueKey: {
            $concat: [
              { $ifNull: ["$_id.phone", ""] },
              "|",
              { $ifNull: ["$_id.email", ""] },
            ],
          },
          name: 1,
          phone: 1,
          email: 1,
          company: 1,
          notes: 1,
          lastRideAt: 1,
          totalSpendInr: 1,
          bookingCount: 1,
          lastStatus: 1,
        },
      },
      { $sort: { lastRideAt: -1 } },
    );

    const customers = await db.collection("bookings").aggregate(pipeline).toArray();

    return {
      data: customers.map((customer) => ({
        id: customer.uniqueKey || customer.phone || customer.email || randomUUID(),
        ...customer,
        lastRideAt: customer.lastRideAt instanceof Date ? customer.lastRideAt.toISOString() : customer.lastRideAt,
      })),
    };
  });
}
