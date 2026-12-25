import mongoose from "mongoose";
import Vendor from "../models/vendor.model.js";
import User from "../models/user.model.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";
import Manager from "../models/manager.model.js";
import Category from "../models/category.model.js";
import Supplier from "../models/supplier.model.js";
import bcrypt from "bcrypt";

const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const startOfMonth = (d) => new Date(d.getFullYear(), d.getMonth(), 1);
const oid = (id) => new mongoose.Types.ObjectId(id);

export const getAdminDashboard = async (req, res) => {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
  const todayStart = startOfDay(now);
  const last7 = new Date(now); last7.setDate(last7.getDate() - 6); last7.setHours(0, 0, 0, 0);

  const [
    vendorCounts,
    pendingRequests,
    totalProducts,
    totalManagers,
    totalCategories,
    totalSuppliers,
    orderAgg,
    monthAgg,
    lastMonthAgg,
    todayAgg,
    recentVendors,
    recentOrders,
    topVendors,
    statusBreakdown,
    dailySales,
    paymentBreakdown,
  ] = await Promise.all([
    Vendor.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Vendor.find({ status: "pending" }).populate("userId", "email").sort({ createdAt: -1 }).limit(8),
    Product.countDocuments(),
    Manager.countDocuments(),
    Category.countDocuments(),
    Supplier.countDocuments(),
    Order.aggregate([
      { $group: { _id: null, totalOrders: { $sum: 1 }, totalRevenue: { $sum: { $cond: [{ $eq: ["$orderStatus", "completed"] }, "$grandTotal", 0] } }, completed: { $sum: { $cond: [{ $eq: ["$orderStatus", "completed"] }, 1, 0] } }, cancelled: { $sum: { $cond: [{ $eq: ["$orderStatus", "cancelled"] }, 1, 0] } }, totalItems: { $sum: { $cond: [{ $eq: ["$orderStatus", "completed"] }, { $sum: "$items.quantity" }, 0] } } } },
    ]),
    Order.aggregate([{ $match: { orderStatus: "completed", createdAt: { $gte: monthStart } } }, { $group: { _id: null, revenue: { $sum: "$grandTotal" }, orders: { $sum: 1 } } }]),
    Order.aggregate([{ $match: { orderStatus: "completed", createdAt: { $gte: lastMonthStart, $lte: lastMonthEnd } } }, { $group: { _id: null, revenue: { $sum: "$grandTotal" }, orders: { $sum: 1 } } }]),
    Order.aggregate([{ $match: { createdAt: { $gte: todayStart } } }, { $group: { _id: null, orders: { $sum: 1 }, revenue: { $sum: { $cond: [{ $eq: ["$orderStatus", "completed"] }, "$grandTotal", 0] } } } }]),
    Vendor.find().populate("userId", "email").sort({ createdAt: -1 }).limit(6),
    Order.find().sort({ createdAt: -1 }).limit(8).select("orderNumber customerName grandTotal paymentMethod paymentStatus orderStatus createdAt vendorId store generatedBy"),
    Order.aggregate([
      { $match: { orderStatus: "completed" } },
      { $group: { _id: "$vendorId", revenue: { $sum: "$grandTotal" }, orders: { $sum: 1 } } },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
      { $lookup: { from: "vendors", localField: "_id", foreignField: "_id", as: "vendor" } },
      { $unwind: { path: "$vendor", preserveNullAndEmptyArrays: true } },
      { $project: { revenue: 1, orders: 1, shopName: "$vendor.shopName", ownerName: "$vendor.ownerName", status: "$vendor.status" } },
    ]),
    Order.aggregate([{ $group: { _id: "$orderStatus", count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { createdAt: { $gte: last7 } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, revenue: { $sum: { $cond: [{ $eq: ["$orderStatus", "completed"] }, "$grandTotal", 0] } }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: { orderStatus: "completed" } },
      { $group: { _id: "$paymentMethod", value: { $sum: "$grandTotal" }, count: { $sum: 1 } } },
    ]),
  ]);

  const vMap = Object.fromEntries(vendorCounts.map((v) => [v._id, v.count]));
  const totalVendors = Object.values(vMap).reduce((a, b) => a + b, 0);
  const o = orderAgg[0] || {};
  const monthRevenue = monthAgg[0]?.revenue || 0;
  const lastRevenue = lastMonthAgg[0]?.revenue || 0;
  const revenueGrowth = lastRevenue > 0 ? Number((((monthRevenue - lastRevenue) / lastRevenue) * 100).toFixed(1)) : (monthRevenue > 0 ? 100 : 0);

  const dayMap = Object.fromEntries(dailySales.map((d) => [d._id, d]));
  const daily = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now); d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    daily.push({ date: key, label, revenue: dayMap[key]?.revenue || 0, orders: dayMap[key]?.orders || 0 });
  }

  res.status(200).json({
    success: true,
    dashboard: {
      totals: {
        vendors: totalVendors,
        activeVendors: vMap.active || 0,
        pendingVendors: vMap.pending || 0,
        suspendedVendors: vMap.suspended || 0,
        rejectedVendors: vMap.rejected || 0,
        products: totalProducts,
        managers: totalManagers,
        categories: totalCategories,
        suppliers: totalSuppliers,
        orders: o.totalOrders || 0,
        completedOrders: o.completed || 0,
        cancelledOrders: o.cancelled || 0,
        totalRevenue: o.totalRevenue || 0,
        totalItemsSold: o.totalItems || 0,
        monthRevenue,
        monthOrders: monthAgg[0]?.orders || 0,
        revenueGrowth,
        todayOrders: todayAgg[0]?.orders || 0,
        todayRevenue: todayAgg[0]?.revenue || 0,
        avgOrderValue: (o.completed || 0) > 0 ? Number(((o.totalRevenue || 0) / o.completed).toFixed(2)) : 0,
      },
      pendingRequests,
      recentVendors,
      recentOrders,
      topVendors,
      statusBreakdown: statusBreakdown.map((s) => ({ name: s._id || "unknown", value: s.count })),
      dailySales: daily,
      paymentBreakdown: paymentBreakdown.map((p) => ({ name: p._id || "unknown", value: p.value, count: p.count })),
    },
  });
};

export const getAdminVendors = async (req, res) => {
  const vendors = await Vendor.find().populate("userId", "email role createdAt").sort({ createdAt: -1 });
  const vendorIds = vendors.map((v) => v._id);
  const [productCounts, orderStats, managerCounts] = await Promise.all([
    Product.aggregate([{ $match: { vendorId: { $in: vendorIds } } }, { $group: { _id: "$vendorId", count: { $sum: 1 } } }]),
    Order.aggregate([{ $match: { vendorId: { $in: vendorIds } } }, { $group: { _id: "$vendorId", orders: { $sum: 1 }, revenue: { $sum: { $cond: [{ $eq: ["$orderStatus", "completed"] }, "$grandTotal", 0] } } } }]),
    Manager.aggregate([{ $match: { vendorId: { $in: vendorIds } } }, { $group: { _id: "$vendorId", count: { $sum: 1 } } }]),
  ]);
  const pMap = Object.fromEntries(productCounts.map((x) => [String(x._id), x.count]));
  const oMap = Object.fromEntries(orderStats.map((x) => [String(x._id), x]));
  const mMap = Object.fromEntries(managerCounts.map((x) => [String(x._id), x.count]));

  const result = vendors.map((v) => ({
    _id: v._id,
    ownerName: v.ownerName,
    shopName: v.shopName,
    phone: v.phone,
    businessAddress: v.businessAddress,
    status: v.status,
    createdAt: v.createdAt,
    email: v.userId?.email || "",
    productCount: pMap[String(v._id)] || 0,
    orderCount: oMap[String(v._id)]?.orders || 0,
    revenue: oMap[String(v._id)]?.revenue || 0,
    managerCount: mMap[String(v._id)] || 0,
  }));

  res.status(200).json({ success: true, vendors: result });
};

export const getAdminVendorDetails = async (req, res) => {
  const { id } = req.params;
  const vendor = await Vendor.findById(id).populate("userId", "email role createdAt");
  if (!vendor) throw "Vendor not found.";

  const [products, managers, orders, orderAgg, categories, suppliers, recentOrders, topProducts] = await Promise.all([
    Product.countDocuments({ vendorId: id }),
    Manager.countDocuments({ vendorId: id }),
    Order.countDocuments({ vendorId: id }),
    Order.aggregate([
      { $match: { vendorId: vendor._id, orderStatus: "completed" } },
      { $group: { _id: null, revenue: { $sum: "$grandTotal" }, items: { $sum: { $sum: "$items.quantity" } }, avg: { $avg: "$grandTotal" } } },
    ]),
    Category.countDocuments({ vendorId: id }),
    Supplier.countDocuments({ vendorId: id }),
    Order.find({ vendorId: id }).sort({ createdAt: -1 }).limit(10).select("orderNumber customerName grandTotal paymentMethod orderStatus createdAt items"),
    Order.aggregate([
      { $match: { vendorId: vendor._id, orderStatus: "completed" } },
      { $unwind: "$items" },
      { $group: { _id: "$items.productId", productName: { $first: "$items.productName" }, quantitySold: { $sum: "$items.quantity" }, revenue: { $sum: "$items.total" } } },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
    ]),
  ]);

  const agg = orderAgg[0] || {};
  res.status(200).json({
    success: true,
    vendor: {
      _id: vendor._id,
      ownerName: vendor.ownerName,
      shopName: vendor.shopName,
      phone: vendor.phone,
      businessAddress: vendor.businessAddress,
      status: vendor.status,
      createdAt: vendor.createdAt,
      email: vendor.userId?.email || "",
    },
    stats: {
      products,
      managers,
      orders,
      categories,
      suppliers,
      revenue: agg.revenue || 0,
      itemsSold: agg.items || 0,
      avgOrderValue: Number((agg.avg || 0).toFixed(2)),
    },
    recentOrders,
    topProducts,
  });
};

export const getAdminOrders = async (req, res) => {
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(300)
    .select("orderNumber customerName grandTotal paymentMethod paymentDetail orderStatus createdAt items store generatedBy vendorId subtotal discount tax");

  res.status(200).json({ success: true, orders });
};

export const getAdminAnalytics = async (req, res) => {
  const now = new Date();
  const months = [];
  for (let i = 5; i >= 0; i--) {
    const start = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999);
    months.push({ label: start.toLocaleDateString("en-US", { month: "short" }), start, end });
  }

  const monthly = await Promise.all(months.map(async (m) => {
    const [agg] = await Order.aggregate([
      { $match: { orderStatus: "completed", createdAt: { $gte: m.start, $lte: m.end } } },
      { $group: { _id: null, revenue: { $sum: "$grandTotal" }, orders: { $sum: 1 } } },
    ]);
    return { month: m.label, revenue: agg?.revenue || 0, orders: agg?.orders || 0 };
  }));

  const vendorGrowth = [];
  for (let i = 5; i >= 0; i--) {
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999);
    const label = new Date(now.getFullYear(), now.getMonth() - i, 1).toLocaleDateString("en-US", { month: "short" });
    const count = await Vendor.countDocuments({ createdAt: { $lte: end } });
    vendorGrowth.push({ month: label, vendors: count });
  }

  const [topVendors, categoryDist, statusDist, totalVendors, activeVendors, totalProducts, totalOrders, revAgg, totalManagers] = await Promise.all([
    Order.aggregate([
      { $match: { orderStatus: "completed" } },
      { $group: { _id: "$vendorId", revenue: { $sum: "$grandTotal" }, orders: { $sum: 1 } } },
      { $sort: { revenue: -1 } },
      { $limit: 7 },
      { $lookup: { from: "vendors", localField: "_id", foreignField: "_id", as: "vendor" } },
      { $unwind: { path: "$vendor", preserveNullAndEmptyArrays: true } },
      { $project: { revenue: 1, orders: 1, name: { $ifNull: ["$vendor.shopName", "Unknown"] } } },
    ]),
    Product.aggregate([
      { $lookup: { from: "categories", localField: "categoryId", foreignField: "_id", as: "category" } },
      { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
      { $group: { _id: { $ifNull: ["$category.categoryName", "Uncategorized"] }, count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 6 },
    ]),
    Vendor.aggregate([{ $group: { _id: "$status", value: { $sum: 1 } } }]),
    Vendor.countDocuments(),
    Vendor.countDocuments({ status: "active" }),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.aggregate([{ $match: { orderStatus: "completed" } }, { $group: { _id: null, revenue: { $sum: "$grandTotal" } } }]),
    User.countDocuments({ role: "manager" }),
  ]);

  res.status(200).json({
    success: true,
    analytics: {
      kpis: {
        totalVendors,
        activeVendors,
        totalProducts,
        totalOrders,
        totalRevenue: revAgg[0]?.revenue || 0,
        totalManagers,
        monthRevenue: monthly[monthly.length - 1]?.revenue || 0,
        monthOrders: monthly[monthly.length - 1]?.orders || 0,
      },
      monthly,
      vendorGrowth,
      topVendors: topVendors.map((v) => ({ name: v.name, revenue: v.revenue, orders: v.orders })),
      categoryDist: categoryDist.map((c) => ({ name: c._id, value: c.count })),
      statusDist: statusDist.map((s) => ({ name: s._id || "unknown", value: s.value })),
    },
  });
};

export const changeAdminPassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) return res.status(400).json({ success: false, error: "Current and new password are required." });
  if (String(newPassword).length < 8) return res.status(400).json({ success: false, error: "New password must be at least 8 characters." });
  const user = await User.findById(req.user._id);
  if (!user) return res.status(404).json({ success: false, error: "User not found." });
  const ok = await bcrypt.compare(String(currentPassword), user.password);
  if (!ok) return res.status(400).json({ success: false, error: "Current password is incorrect." });
  user.password = await bcrypt.hash(String(newPassword), 10);
  await user.save();
  res.status(200).json({ success: true, message: "Password updated successfully." });
};
