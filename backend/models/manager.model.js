import mongoose from "mongoose";

const managerSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
    },

    encryptedPassword: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

const Manager = mongoose.model("Manager", managerSchema);

export default Manager;