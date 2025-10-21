import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { handle } from "@/lib/api-helpers";

export async function GET() {
  return handle(async () => {
    const db = await getDb();
    
    // For now, return the admin user profile
    // In a real app, you'd get the user from the JWT token
    let user = await db.collection("users").findOne({ email: "admin@dera-taxi.com" });
    
    // If user doesn't exist, create it
    if (!user) {
      const newUser = {
        email: "admin@dera-taxi.com",
        name: "Admin User",
        phone: "+91 98765 43210",
        role: "Owner",
        company: "Dera Taxi",
        department: "Management",
        joinDate: "2024-01-15",
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      const result = await db.collection("users").insertOne(newUser);
      user = { ...newUser, _id: result.insertedId };
    }

    return NextResponse.json({
      data: {
        id: user._id.toString(),
        name: user.name || "Admin User",
        email: user.email,
        phone: user.phone || "+91 98765 43210",
        role: user.role || "Owner",
        company: user.company || "Dera Taxi",
        department: user.department || "Management",
        joinDate: user.joinDate || "2024-01-15",
        lastLogin: user.lastLogin || new Date().toISOString(),
      }
    });
  });
}

export async function PUT(request: NextRequest) {
  return handle(async () => {
    const db = await getDb();
    const body = await request.json();
    
    const { name, email, phone, role, company, department } = body;
    
    // For now, update the admin user
    // In a real app, you'd get the user ID from the JWT token
    const result = await db.collection("users").updateOne(
      { email: "admin@dera-taxi.com" },
      {
        $set: {
          name,
          email,
          phone,
          role,
          company,
          department,
          updatedAt: new Date().toISOString(),
        }
      }
    );

    // If user doesn't exist, create it
    if (result.matchedCount === 0) {
      const newUser = {
        email: "admin@dera-taxi.com",
        name: name || "Admin User",
        phone: phone || "+91 98765 43210",
        role: role || "Owner",
        company: company || "Dera Taxi",
        department: department || "Management",
        joinDate: "2024-01-15",
        lastLogin: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      await db.collection("users").insertOne(newUser);
    }

    // Return updated user data
    const updatedUser = await db.collection("users").findOne({ email: "admin@dera-taxi.com" });
    
    return NextResponse.json({
      data: {
        id: updatedUser._id.toString(),
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        role: updatedUser.role,
        company: updatedUser.company,
        department: updatedUser.department,
        joinDate: updatedUser.joinDate,
        lastLogin: updatedUser.lastLogin,
      }
    });
  });
}
