import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
  {
    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      required: true,
    },
    expenseType: {
      type: String,
      enum: ["general", "rent", "utilities", "salaries", "transport", "packaging", "maintenance", "marketing", "others"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    note: {
      type: String,
      trim: true,
      default: "",
    },
    date: {
      type: Date,
      default: Date.now,
    },
    createdBy: {
      id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
      name: { type: String, required: true, trim: true },
      role: { type: String, required: true, trim: true },
    },
  },
  { timestamps: true },
);

export default mongoose.model("Expense", expenseSchema);
