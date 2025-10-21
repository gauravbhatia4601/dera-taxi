#!/usr/bin/env tsx

// Load environment variables FIRST before any other imports
import { config } from "dotenv";
import { resolve } from "path";
config({ path: resolve(__dirname, "../.env.local") });

// Now import other modules after env vars are loaded
import bcrypt from "bcrypt";
import type { UserDocument } from "../src/lib/types";

const SALT_ROUNDS = 10;

async function createAdminUser() {
  // Import mongodb functions only when needed (after env vars are loaded)
  const { getDb, getMongoClient } = await import("../src/lib/mongodb");
  const client = await getMongoClient();
  
  try {
    console.log("🔐 Creating admin user...");
    
    const db = await getDb();
    const usersCollection = db.collection<UserDocument>("users");

    // Check if admin user already exists
    const existingAdmin = await usersCollection.findOne({ email: "admin@derataxi.com" });
    
    if (existingAdmin) {
      console.log("⚠️  Admin user already exists!");
      console.log("Email:", existingAdmin.email);
      console.log("Name:", existingAdmin.name);
      console.log("Role:", existingAdmin.role);
      console.log("Status:", existingAdmin.status);
      
      // Ask if user wants to reset password
      const defaultPassword = "Admin@123";
      const passwordHash = await bcrypt.hash(defaultPassword, SALT_ROUNDS);
      
      await usersCollection.updateOne(
        { email: "admin@derataxi.com" },
        { 
          $set: { 
            passwordHash,
            updatedAt: new Date(),
            status: "active"
          } 
        }
      );
      
      console.log("\n✅ Admin password has been reset!");
      console.log("Email: admin@derataxi.com");
      console.log("Password:", defaultPassword);
      console.log("\n⚠️  Please change this password after logging in!");
      
      return;
    }

    // Create new admin user
    const defaultPassword = "Admin@123";
    const passwordHash = await bcrypt.hash(defaultPassword, SALT_ROUNDS);

    const adminUser: UserDocument = {
      email: "admin@derataxi.com",
      name: "Admin User",
      role: "admin",
      status: "active",
      passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await usersCollection.insertOne(adminUser as any);

    // Create unique index on email
    await usersCollection.createIndex({ email: 1 }, { unique: true });

    console.log("✅ Admin user created successfully!");
    console.log("\n📧 Login Credentials:");
    console.log("Email: admin@derataxi.com");
    console.log("Password:", defaultPassword);
    console.log("\n⚠️  Please change this password after logging in!");
    
  } catch (error) {
    console.error("❌ Error creating admin user:", error);
    throw error;
  } finally {
    await client.close();
  }
}

// Run if executed directly
if (require.main === module) {
  createAdminUser()
    .then(() => {
      console.log("\n✨ Done!");
      process.exit(0);
    })
    .catch((error) => {
      console.error("\n❌ Failed:", error);
      process.exit(1);
    });
}

export { createAdminUser };

