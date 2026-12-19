const mongoose = require("mongoose");
const Product = require("../models/Product");
const Order = require("../models/Order");
const User = require("../models/User");
const httpError = require("../utils/httpError");

const LOW_STOCK_THRESHOLD = 10;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getPaging = (query, defaultLimit = 10) => ({
  page: Math.max(parseInt(query.page) || 1, 1),
  limit: Math.min(Math.max(parseInt(query.limit) || defaultLimit, 1), 50),
});

// GET /api/admin/stats
exports.getStats = async (req, res, next) => {
  try {
    const [
      totalProducts,
      totalCustomers,
      totalOrders,
      pendingOrders,
      lowStockCount,
      outOfStockCount,
      salesAgg,
      lowStockProducts,
      recentOrders,
    ] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments({ role: "customer" }),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: "pending" }),
      Product.countDocuments({ stock: { $lte: LOW_STOCK_THRESHOLD } }), // 0 serthu
      Product.countDocuments({ stock: 0 }),
      // Cancel aana orders sales-la serkka koodaadhu
      Order.aggregate([
        { $match: { orderStatus: { $ne: "cancelled" } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      Product.find({ stock: { $lte: LOW_STOCK_THRESHOLD } })
        .sort({ stock: 1, name: 1 })
        .limit(10)
        .select("name brand stock isActive"),
      Order.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("user", "name email")
        .select("totalAmount orderStatus createdAt user"),
    ]);

    res.json({
      success: true,
      stats: {
        totalProducts,
        totalCustomers,
        totalOrders,
        totalSales: salesAgg[0]?.total || 0,
        pendingOrders,
        lowStockCount,
        outOfStockCount,
        lowStockThreshold: LOW_STOCK_THRESHOLD,
      },
      lowStockProducts,
      recentOrders,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/products?search=&category=&status=active|inactive&lowStock=true&page=&limit=
exports.getAdminProducts = async (req, res, next) => {
  try {
    const { search, category, status, lowStock } = req.query;
    const { page, limit } = getPaging(req.query);
    const filter = {};

    if (typeof search === "string" && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ name: regex }, { brand: regex }];
    }

    if (category) {
      if (!mongoose.isValidObjectId(category)) throw httpError(400, "Invalid category ID");
      filter.category = category;
    }

    if (status) {
      if (status === "active") filter.isActive = true;
      else if (status === "inactive") filter.isActive = false;
      else throw httpError(400, "status must be active or inactive");
    }

    if (lowStock === "true") filter.stock = { $lte: LOW_STOCK_THRESHOLD };

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    res.json({ success: true, total, page, pages: Math.ceil(total / limit), products });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/customers?search=&page=&limit=
exports.getCustomers = async (req, res, next) => {
  try {
    const { search } = req.query;
    const { page, limit } = getPaging(req.query);
    const filter = { role: "customer" };

    if (typeof search === "string" && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ name: regex }, { email: regex }, { phone: regex }];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    const stats = await Order.aggregate([
      { $match: { user: { $in: users.map((u) => u._id) } } },
      {
        $group: {
          _id: "$user",
          orderCount: { $sum: 1 },
          totalSpent: {
            $sum: { $cond: [{ $ne: ["$orderStatus", "cancelled"] }, "$totalAmount", 0] },
          },
        },
      },
    ]);
    const statMap = new Map(stats.map((s) => [String(s._id), s]));

    const customers = users.map((u) => ({
      ...u,
      orderCount: statMap.get(String(u._id))?.orderCount || 0,
      totalSpent: statMap.get(String(u._id))?.totalSpent || 0,
    }));

    res.json({ success: true, total, page, pages: Math.ceil(total / limit), customers });
  } catch (err) {
    next(err);
  }
};