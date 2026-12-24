import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";

import User from "../models/user.model.js";

const seedAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password || password.length < 8) {
    throw new Error(
      "Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 8 characters) in backend/.env before running npm run seed:admin.",
    );
  }

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing in backend/.env.");
  }

  await mongoose.connect(process.env.MONGO_URI);

  try {
    const existing = await User.findOne({ role: "admin" });

    if (existing) {
      console.log("Admin already exists. Skipping.");
      return;
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    try {
      await User.create({ email, password: hashedPassword, role: "admin" });
      console.log("Admin created with hashed password.");
    } catch (error) {
      if (error.code === 11000) {
        console.log("Admin already exists. Skipping.");
      } else {
        throw error;
      }
    }
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin().catch((error) => {
  console.error("Admin seed failed:", error.message);
  process.exitCode = 1;
});
