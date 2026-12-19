const mongoose = require("mongoose");
const Category = require("../models/Category");
const Product = require("../models/Product");
const httpError = require("../utils/httpError");

const allowedFields = ["name", "description", "image", "isActive"];
const pickFields = (body) =>
  Object.fromEntries(Object.entries(body || {}).filter(([k]) => allowedFields.includes(k)));

const checkId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw httpError(400, "Invalid category ID");
};

// GET /api/categories (public, active mattum)
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json({ success: true, categories });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/categories (admin, ellame + product count)
exports.getAllCategories = async (req, res, next) => {
  try {
    const [categories, counts] = await Promise.all([
      Category.find().sort({ name: 1 }).lean(),
      Product.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
    ]);
    const countMap = new Map(counts.map((c) => [String(c._id), c.count]));

    res.json({
      success: true,
      categories: categories.map((c) => ({ ...c, productCount: countMap.get(String(c._id)) || 0 })),
    });
  } catch (err) {
    next(err);
  }
};

// POST /api/categories
exports.createCategory = async (req, res, next) => {
  try {
    const data = pickFields(req.body);
    if (typeof data.name !== "string" || !data.name.trim()) {
      throw httpError(400, "Category name is required");
    }
    const category = await Category.create(data);
    res.status(201).json({ success: true, category });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/categories/:id
exports.updateCategory = async (req, res, next) => {
  try {
    checkId(req.params.id);
    const category = await Category.findById(req.params.id);
    if (!category) throw httpError(404, "Category not found");

    category.set(pickFields(req.body));
    await category.save();
    res.json({ success: true, category });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/categories/:id
exports.deleteCategory = async (req, res, next) => {
  try {
    checkId(req.params.id);

    const inUse = await Product.countDocuments({ category: req.params.id });
    if (inUse > 0) {
      throw httpError(
        409,
        `Cannot delete: ${inUse} product(s) use this category. Deactivate it instead.`
      );
    }

    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) throw httpError(404, "Category not found");

    res.json({ success: true, message: "Category deleted" });
  } catch (err) {
    next(err);
  }
};