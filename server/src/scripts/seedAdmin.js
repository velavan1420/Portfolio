
import "dotenv/config";
import dns from "node:dns";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDatabase } from "../config/db.js";
import AdminUser from "../models/AdminUser.js";
import WebsiteSettings from "../models/WebsiteSettings.js";

// Use the DNS resolver that worked for your current network.
dns.setServers(["10.203.248.183"]);

async function run() {
  const name = process.env.ADMIN_NAME || "Velavan Owner";
  const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "";
  const role = ["owner", "admin", "staff"].includes(process.env.ADMIN_ROLE)
    ? process.env.ADMIN_ROLE
    : "owner";

  if (!email || password.length < 8) {
    throw new Error(
      "Set ADMIN_EMAIL and ADMIN_PASSWORD (minimum 8 characters) in server/.env"
    );
  }

  await connectDatabase(process.env.MONGODB_URI);

  const existing = await AdminUser.findOne({ email });

  if (existing) {
    console.log(`Admin user "${email}" already exists.`);
  } else {
    const passwordHash = await bcrypt.hash(password, 12);

    await AdminUser.create({
      name,
      email,
      passwordHash,
      role,
      active: true
    });

    console.log(`Created first admin user: ${email} (role: ${role})`);
  }

  await WebsiteSettings.findOneAndUpdate(
    { key: "primary" },
    { $setOnInsert: { key: "primary" } },
    { upsert: true }
  );

  console.log("Admin seed completed successfully.");
}

run()
  .catch((err) => {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect().catch(() => {});
  });
