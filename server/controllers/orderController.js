const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const httpError = require("../utils/httpError");
const { getUnitPrice, calculateTotals } = require("../utils/pricing");

const PHONE_REGEX = /^[0-9+\-\s]{10,15}$/;
const POSTAL_REGEX = /^\d{6}$/;
const PAYMENT_METHODS = ["cod", "demo_card"];
const ORDER_STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"];
const MAX_ITEMS = 50;

// Edha edhukku maathalam
const TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const validateShipping = (addr) => {
  const errors = [];
  const clean = {};
  const a = addr && typeof addr === "object" ? addr : {};

  const required = [
    ["fullName", "Full name"],
    ["phone", "Phone"],
    ["address", "Address"],
    ["city", "City"],
    ["state", "State"],
    ["postalCode", "Postal code"],
  ];
  for (const [key, label] of required) {
    if (typeof a[key] !== "string" || !a[key].trim()) errors.push(`${label} is required`);
    else clean[key] = a[key].trim();
  }
  if (clean.phone && !PHONE_REGEX.test(clean.phone)) errors.push("Enter a valid phone number");
  if (clean.postalCode && !POSTAL_REGEX.test(clean.postalCode)) errors.push("Postal code must be 6 digits");

  return { errors, clean };
};

// POST /api/orders
exports.createOrder = async (req, res, next) => {
  const reserved = []; // stock reduce panna items, thappu vandha thirumba kudukkanum

  try {
    const { items, shippingAddress, paymentMethod = "cod" } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) throw httpError(400, "Cart is empty");
    if (items.length > MAX_ITEMS) throw httpError(400, `Maximum ${MAX_ITEMS} different products per order`);
    if (!PAYMENT_METHODS.includes(paymentMethod)) throw httpError(400, "Invalid payment method");

    const { errors, clean } = validateShipping(shippingAddress);
    if (errors.length) throw httpError(400, errors.join(", "));

    // Same product rendu thadava vandha quantity-ah serthuduvom
    const qtyById = new Map();
    for (const item of items) {
      const id = item?.product;
      const qty = item?.quantity;
      if (typeof id !== "string" || !mongoose.isValidObjectId(id)) {
        throw httpError(400, "Invalid product ID");
      }
      if (!Number.isInteger(qty) || qty < 1 || qty > 100) {
        throw httpError(400, "Quantity must be a whole number between 1 and 100");
      }
      qtyById.set(id, (qtyById.get(id) || 0) + qty);
    }

    // Price, name ellam DB-la irundhu. Frontend anuppurathu nambala
    const products = await Product.find({ _id: { $in: [...qtyById.keys()] } });
    const productMap = new Map(products.map((p) => [String(p._id), p]));

    const orderItems = [];
    for (const [id, quantity] of qtyById) {
      const product = productMap.get(id);
      if (!product || !product.isActive) {
        throw httpError(404, "A product in your cart is no longer available");
      }
      if (product.stock < quantity) {
        throw httpError(
          409,
          product.stock === 0
            ? `${product.name} is out of stock`
            : `Only ${product.stock} units of ${product.name} are available`
        );
      }
      orderItems.push({
        product: product._id,
        productName: product.name,
        quantity,
        price: getUnitPrice(product),
      });
    }

    const { subtotal, shippingFee, total } = calculateTotals(orderItems);

    // Stock-ah atomic-aa reduce pannurom. "stock >= quantity" condition-oda,
    // rendu per ore nerathula vaangina kooda stock minus aagaadhu
    for (const item of orderItems) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product, isActive: true, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } }
      );
      if (!updated) throw httpError(409, `${item.productName} just went out of stock`);
      reserved.push(item);
    }

    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress: clean,
      subtotal,
      shippingFee,
      totalAmount: total,
      paymentMethod,
      paymentStatus: paymentMethod === "demo_card" ? "paid" : "pending",
    });

    res.status(201).json({ success: true, order });
  } catch (err) {
    // Order create aagala na, reduce panna stock-ah thirumba kudu
    if (reserved.length) {
      await Promise.all(
        reserved.map((i) => Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } }))
      ).catch((e) => console.error("Stock rollback failed:", e));
    }
    next(err);
  }
};

// GET /api/orders/my-orders
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders/:id
exports.getOrderById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) throw httpError(400, "Invalid order ID");

    const order = await Order.findById(req.params.id).populate("user", "name email phone");
    if (!order) throw httpError(404, "Order not found");

    const isOwner = order.user && order.user._id.equals(req.user._id);
    // Vera yaaroda order-ah paartha "not found" dhaan, order irukku nu kooda theriya vendaam
    if (!isOwner && req.user.role !== "admin") throw httpError(404, "Order not found");

    res.json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

// GET /api/orders (admin)
exports.getAllOrders = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 50);

    const filter = {};

    if (status) {
      if (!ORDER_STATUSES.includes(status)) throw httpError(400, "Invalid status filter");
      filter.orderStatus = status;
    }

    if (typeof search === "string" && search.trim()) {
      const term = search.trim();
      const regex = new RegExp(escapeRegex(term), "i");
      filter.$or = [{ "shippingAddress.fullName": regex }, { "shippingAddress.phone": regex }];
      if (mongoose.isValidObjectId(term)) filter.$or.push({ _id: term });
    }

    const [orders, total] = await Promise.all([
      Order.find(filter)
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Order.countDocuments(filter),
    ]);

    res.json({ success: true, total, page, pages: Math.ceil(total / limit), orders });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/orders/:id/status (admin)
exports.updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body || {};

    if (!mongoose.isValidObjectId(id)) throw httpError(400, "Invalid order ID");
    if (!ORDER_STATUSES.includes(status)) {
      throw httpError(400, `Status must be one of: ${ORDER_STATUSES.join(", ")}`);
    }

    const order = await Order.findById(id);
    if (!order) throw httpError(404, "Order not found");

    if (!TRANSITIONS[order.orderStatus].includes(status)) {
      throw httpError(400, `Cannot change status from ${order.orderStatus} to ${status}`);
    }

    const update = { orderStatus: status };
    if (status === "delivered" && order.paymentMethod === "cod") update.paymentStatus = "paid";
    
    if (status === "cancelled" && order.paymentStatus === "paid") update.paymentStatus = "refunded";

    // Status innum pazhaya maariye irundha mattum update aagum
    const updated = await Order.findOneAndUpdate(
      { _id: id, orderStatus: order.orderStatus },
      update,
      { new: true }
    );
    if (!updated) throw httpError(409, "Order was just updated. Refresh and try again");

    // Cancel panna stock thirumba add aagum
    if (status === "cancelled") {
      await Promise.all(
        updated.items.map((i) =>
          Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } })
        )
      );
    }

    res.json({ success: true, order: updated });
  } catch (err) {
    next(err);
  }
};
// PATCH /api/orders/:id/cancel (customer, own order, pending or confirmed mattum)
const CUSTOMER_CANCELLABLE = ["pending", "confirmed"];

exports.cancelMyOrder = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) throw httpError(400, "Invalid order ID");

    // user filter irukkaradhaala vera yaaroda order-ah cancel panna mudiyaadhu
    const order = await Order.findOne({ _id: id, user: req.user._id });
    if (!order) throw httpError(404, "Order not found");

    if (!CUSTOMER_CANCELLABLE.includes(order.orderStatus)) {
      throw httpError(400, `This order is ${order.orderStatus} and can no longer be cancelled`);
    }

    const update = { orderStatus: "cancelled" };
    if (order.paymentStatus === "paid") update.paymentStatus = "refunded";

    // Status innum pazhaya maariye irundha mattum update aagum
    const updated = await Order.findOneAndUpdate(
      { _id: id, user: req.user._id, orderStatus: order.orderStatus },
      update,
      { new: true }
    );
    if (!updated) throw httpError(409, "Order was just updated. Refresh and try again");

    // Stock thirumba add pannu
    await Promise.all(
      updated.items.map((i) =>
        Product.updateOne({ _id: i.product }, { $inc: { stock: i.quantity } })
      )
    );

    res.json({ success: true, order: updated });
  } catch (err) {
    next(err);
  }
};