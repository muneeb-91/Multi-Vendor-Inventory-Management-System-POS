import Order from "../models/order.model.js";
import Purchase from "../models/purchase.model.js";
import Product from "../models/product.model.js";

const buildDateMatch = (startDate, endDate, field = "createdAt") => {
  if (!startDate && !endDate) return {};
  const range = {};
  if (startDate) range.$gte = new Date(startDate);
  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    range.$lte = end;
  }
  return { [field]: range };
};

export const getVendorReports = async (req, res) => {
  const { startDate, endDate } = req.query;
  const vendorObjectId = req.user.vendorId;

  const orderMatch = { vendorId: vendorObjectId, ...buildDateMatch(startDate, endDate, "createdAt") };
  const completedOrderMatch = { ...orderMatch, orderStatus: "completed" };
  const purchaseMatch = { vendorId: vendorObjectId, ...buildDateMatch(startDate, endDate, "purchaseDate") };

  const [orderAgg] = await Order.aggregate([
    { $match: completedOrderMatch },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: "$grandTotal" },
        totalDiscount: { $sum: "$discount" },
        totalTax: { $sum: "$tax" },
        totalItemsSold: { $sum: { $sum: "$items.quantity" } },
      },
    },
  ]);

  const [cancelledAgg] = await Order.aggregate([
    { $match: { ...orderMatch, orderStatus: "cancelled" } },
    { $group: { _id: null, cancelledOrders: { $sum: 1 } } },
  ]);

  const [purchaseAgg] = await Purchase.aggregate([
    { $match: purchaseMatch },
    { $group: { _id: null, totalPurchases: { $sum: 1 }, totalSpent: { $sum: "$totalAmount" } } },
  ]);

  const [productAgg] = await Product.aggregate([
    { $match: { vendorId: vendorObjectId } },
    {
      $group: {
        _id: null,
        totalProducts: { $sum: 1 },
        activeProducts: { $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] } },
        inactiveProducts: { $sum: { $cond: [{ $eq: ["$status", "inactive"] }, 1, 0] } },
        outOfStock: { $sum: { $cond: [{ $lte: ["$stock", 0] }, 1, 0] } },
        lowStock: { $sum: { $cond: [{ $and: [{ $gt: ["$stock", 0] }, { $lte: ["$stock", 5] }] }, 1, 0] } },
        inventoryValue: { $sum: { $multiply: ["$stock", "$purchasePrice"] } },
      },
    },
  ]);

  const topProducts = await Order.aggregate([
    { $match: completedOrderMatch },
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.productId",
        productName: { $first: "$items.productName" },
        quantitySold: { $sum: "$items.quantity" },
        revenue: { $sum: "$items.total" },
      },
    },
    { $sort: { revenue: -1 } },
    { $limit: 5 },
  ]);

  const [costAgg] = await Order.aggregate([
    { $match: completedOrderMatch },
    { $unwind: "$items" },
    {
      $lookup: {
        from: "products",
        localField: "items.productId",
        foreignField: "_id",
        as: "product",
      },
    },
    { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
    {
      $group: {
        _id: null,
        soldGoodsCost: {
          $sum: { $multiply: ["$items.quantity", { $ifNull: ["$product.purchasePrice", 0] }] },
        },
      },
    },
  ]);

  const totalRevenue = orderAgg?.totalRevenue || 0;
  const totalSpent = purchaseAgg?.totalSpent || 0;
  const soldGoodsCost = costAgg?.soldGoodsCost || 0;
  const grossProfit = totalRevenue - soldGoodsCost;

  res.status(200).json({
    success: true,
    report: {
      period: { startDate: startDate || null, endDate: endDate || null },
      orders: {
        total: orderAgg?.totalOrders || 0,
        cancelled: cancelledAgg?.cancelledOrders || 0,
        totalRevenue,
        totalDiscount: orderAgg?.totalDiscount || 0,
        totalTax: orderAgg?.totalTax || 0,
        totalItemsSold: orderAgg?.totalItemsSold || 0,
      },
      purchases: {
        total: purchaseAgg?.totalPurchases || 0,
        totalSpent,
      },
      profit: {
        grossProfit,
        soldGoodsCost,
        margin: totalRevenue > 0 ? Number(((grossProfit / totalRevenue) * 100).toFixed(2)) : 0,
      },
      products: {
        total: productAgg?.totalProducts || 0,
        active: productAgg?.activeProducts || 0,
        inactive: productAgg?.inactiveProducts || 0,
        outOfStock: productAgg?.outOfStock || 0,
        lowStock: productAgg?.lowStock || 0,
        inventoryValue: productAgg?.inventoryValue || 0,
      },
      topProducts,
    },
  });
};
