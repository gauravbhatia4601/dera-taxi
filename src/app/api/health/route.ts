import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDb();
    const { ok } = await db.command({ ping: 1 });

    return NextResponse.json({ status: ok === 1 ? "healthy" : "degraded" });
  } catch (error) {
    console.error("MongoDB health check failed", error);
    return NextResponse.json({ status: "unhealthy" }, { status: 500 });
  }
}
