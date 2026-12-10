const mongoose = require("mongoose");
const Product = require("../models/Product");
const Category = require("../models/Category");

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const sortOptions = {
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  rating: { rating: -1 },
  name_asc: { name: 1 },
};

const allowedFields = [
  "name", "description", "price", "discountPrice", "category",
  "brand", "image", "stock", "rating", "isActive",
];
const pickFields = (body) =>
  Object.fromEntries(Object.entries(body).filter(([k]) => allowedFields.includes(k)));

const badRequest = (res, message) => res.status(400).json({ success: false, message });

// GET /api/products
exports.getProducts = async (req, res, next) => {
  try {
    const { search, category, minPrice, maxPrice, inStock, sort = "newest" } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 12, 1), 50);

    const filter = { isActive: true };

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), "i");
      filter.$or = [{ name: regex }, { brand: regex }, { description: regex }];
    }

    if (category) {
      if (mongoose.isValidObjectId(category)) {
        filter.category = category;
      } else {
        const cat = await Category.findOne({
          name: new RegExp(`^${escapeRegex(category.trim())}$`, "i"),
        });
        if (!cat) {
          return res.json({ success: true, total: 0, page, pages: 0, products: [] });
        }
        filter.category = cat._id;
      }
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined) {
        if (isNaN(minPrice) || Number(minPrice) < 0) return badRequest(res, "Invalid minPrice");
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined) {
        if (isNaN(maxPrice) || Number(maxPrice) < 0) return badRequest(res, "Invalid maxPrice");
        filter.price.$lte = Number(maxPrice);
      }
    }

    if (inStock === "true") filter.stock = { $gt: 0 };

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate("category", "name")
        .sort(sortOptions[sort] || sortOptions.newest)
        .skip((page - 1) * limit)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    res.json({ success: true, total, page, pages: Math.ceil(total / limit), products });
  } catch (err) {
    next(err);
  }
};

// GET /api/products/:id
exports.getProductById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return badRequest(res, "Invalid product ID");
    const product = await Product.findById(req.params.id).populate("category", "name");
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

// POST /api/products
exports.createProduct = async (req, res, next) => {
  try {
    const data = pickFields(req.body);
    if (!mongoose.isValidObjectId(data.category)) return badRequest(res, "Invalid category ID");
    if (!(await Category.exists({ _id: data.category }))) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    const product = await Product.create(data);
    res.status(201).json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/products/:id
exports.updateProduct = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return badRequest(res, "Invalid product ID");
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    const data = pickFields(req.body);
    if (data.category && !(await Category.exists({ _id: data.category }))) {
      return res.status(404).json({ success: false, message: "Category not found" });
    }
    product.set(data);
    await product.save(); // save() use pannadhaala discountPrice validator correct-aa work aagum
    res.json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/products/:id
exports.deleteProduct = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return badRequest(res, "Invalid product ID");
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });
    res.json({ success: true, message: "Product deleted" });
  } catch (err) {
    next(err);
  }
};