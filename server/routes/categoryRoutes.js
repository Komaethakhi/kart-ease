const express = require("express");
const Category = require("../models/Category");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json({ success: true, categories });
  } catch (err) {
    next(err);
  }
});

module.exports = router;