import { hash } from "bcryptjs";
import { MongoClient } from "mongodb";
import envPackage from "@next/env";
import { z } from "zod";

const { loadEnvConfig } = envPackage;
loadEnvConfig(process.cwd());

const uri = process.env.MONGODB_URI;
const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;

if (!uri || !email || !password) {
  throw new Error("Set MONGODB_URI, ADMIN_EMAIL, and ADMIN_PASSWORD before running the seed script.");
}
if (!z.string().email().max(254).safeParse(email).success) {
  throw new Error("ADMIN_EMAIL must be a valid email address.");
}
if (password.length < 14) {
  throw new Error("ADMIN_PASSWORD must be at least 14 characters.");
}
if (Buffer.byteLength(password, "utf8") > 72) {
  throw new Error("ADMIN_PASSWORD must be no more than 72 UTF-8 bytes for bcrypt.");
}

const client = new MongoClient(uri);

try {
  await client.connect();
  const database = client.db();
  const admins = database.collection("admins");
  const loginAttempts = database.collection("adminLoginAttempts");
  const siteSettings = database.collection("siteSettings");

  const existingSiteSettings = await siteSettings.findOne({ _id: "primary" });
  if (
    !existingSiteSettings?.published?.content ||
    Object.keys(existingSiteSettings.published.content).length === 0
  ) {
    throw new Error("Portfolio content is missing from MongoDB. Restore the portfolio settings document before seeding the admin account.");
  }

  await loginAttempts.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
  await admins.updateOne(
    { _id: email },
    {
      $setOnInsert: {
        email,
        passwordHash: await hash(password, 12),
        role: "owner",
        createdAt: new Date(),
      },
    },
    { upsert: true },
  );

  console.log("Admin account is ready; portfolio content is stored in MongoDB.");
} finally {
  await client.close();
}
