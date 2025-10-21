import { NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { ensureBody, handle } from "@/lib/api-helpers";
import { signAuthToken } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import type { UserDocument } from "@/lib/types";

interface LoginBody {
  email: string;
  password: string;
}

export async function POST(request: Request) {
  return handle(async () => {
    const { email, password } = await ensureBody<LoginBody>(request);

    if (!email || !password) {
      return NextResponse.json({ message: "Email and password are required" }, { status: 400 });
    }

    // Query the database for the user
    const db = await getDb();
    const user = await db.collection<UserDocument>("users").findOne({ email: email.toLowerCase() });

    if (!user) {
      return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
    }

    // Check if user is active
    if (user.status !== "active") {
      return NextResponse.json({ message: "Account is not active" }, { status: 403 });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json({ message: "Invalid credentials" }, { status: 401 });
    }

    // Update last login time
    await db.collection("users").updateOne(
      { email: email.toLowerCase() },
      { $set: { lastLoginAt: new Date() } }
    );

    const token = await signAuthToken(email);
    const response = NextResponse.json({ 
      message: "Authenticated",
      token: token, // Include token in response for API testing
      user: {
        email: user.email,
        name: user.name,
        role: user.role,
      }
    });
    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24, // 1 day
    });

    return response;
  });
}
