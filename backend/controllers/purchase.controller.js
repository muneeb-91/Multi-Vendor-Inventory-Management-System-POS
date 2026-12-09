import mongoose from "mongoose";
import Purchase from "../models/purchase.model.js";
import Product from "../models/product.model.js";
import Supplier from "../models/supplier.model.js";

export const createPurchase = async (req, res) => {
  const { supplierId, items, notes = "", purchaseDate } = req.body;

  const uniqueProductIds = new Set(items.map((item) => item.productId));
  if (uniqueProductIds.size !== items.length) {
    throw "Duplicate products are not allowed in the same purchase.";
  }

  const supplier = await Supplier.findOne({
    _id: supplierId,
    vendorId: req.user.vendorId,
  });
  if (!supplier) throw "Supplier not found.";

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const productIds = items.map((item) => item.productId);
    const products = await Product.find({
      _id: { $in: productIds },
      vendorId: req.user.vendorId,
    }).session(session);

    if (products.length !== items.length) {
      throw "One or more products not found.";
    }

    const productMap = new Map();
    products.forEach((product) => productMap.set(product._id.toString(), product));

    let totalAmount = 0;
    const purchaseItems = [];
    const bulkUpdates = [];

    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) throw "Product not found.";

      const unitCost = Number(item.unitCost ?? product.purchasePrice ?? 0);
      if (unitCost < 0) throw "Unit cost cannot be negative.";

      const total = unitCost * item.quantity;
      totalAmount += total;

      purchaseItems.push({
        productId: product._id,
        productName: product.name,
        quantity: item.quantity,
        unitCost,
        total,
      });

      bulkUpdates.push({
        updateOne: {
          filter: { _id: product._id, vendorId: req.user.vendorId },
          update: {
            $inc: { stock: item.quantity },
            $set: { purchasePrice: unitCost, purchaseDate: purchaseDate || new Date() },
          },
        },
      });
    }

    const [purchase] = await Purchase.create(
      [
        {
          vendorId: req.user.vendorId,
          supplierId: supplier._id,
          supplierName: supplier.supplierName,
          items: purchaseItems,
          totalAmount,
          notes,
          purchaseDate: purchaseDate || new Date(),
          createdBy: {
            id: req.user._id,
            name: req.user.name || "Vendor",
            role: req.user.role,
          },
        },
      ],
      { session },
    );

    await Product.bulkWrite(bulkUpdates, { session });
    await session.commitTransaction();

    res.status(201).json({
      success: true,
      message: "Purchase recorded successfully.",
      purchase,
    });
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const getPurchases = async (req, res) => {
  const { startDate, endDate } = req.query;
  const filter = { vendorId: req.user.vendorId };

  if (startDate || endDate) {
    filter.purchaseDate = {};
    if (startDate) filter.purchaseDate.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.purchaseDate.$lte = end;
    }
  }

  const purchases = await Purchase.find(filter)
    .populate("supplierId", "supplierName")
    .sort({ purchaseDate: -1, createdAt: -1 });

  const totalSpent = purchases.reduce((sum, p) => sum + (p.totalAmount || 0), 0);

  res.status(200).json({
    success: true,
    purchases,
    summary: {
      count: purchases.length,
      totalSpent,
    },
  });
};
