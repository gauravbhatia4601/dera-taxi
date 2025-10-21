import { NextResponse } from "next/server";
import { handle } from "@/lib/api-helpers";

export async function POST() {
  return handle(async () => {
    const response = NextResponse.json({ message: "Logged out" });
    response.cookies.set("token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      expires: new Date(0),
      path: "/",
    });
    return response;
  });
}
