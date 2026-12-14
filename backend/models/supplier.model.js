import mongoose from "mongoose";

const supplierSchema = new mongoose.Schema(
  {
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: true,
    },

    companyName: {
      type: String,
      required: true,
      trim: true,
      minLength: 2,
      maxLength: 60,
    },

    companyEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },

    contactPerson: {
      type: String,
      required: true,
      trim: true,
      minLength: 2,
      maxLength: 50,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
      minLength: 11,
      maxLength: 15,
    },

    address: {
      type: String,
      trim: true,
      required: true,
      maxLength: 100,
    },

    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },

    // Legacy fields kept for backward compatibility with old supplier records
    supplierName: { type: String, trim: true },
    email: { type: String, trim: true, lowercase: true },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Supplier", supplierSchema);
