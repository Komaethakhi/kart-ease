const express = require("express");
const { getStats, getAdminProducts, getCustomers } = require("../controllers/adminController");
const { getAllCategories } = require("../controllers/categoryController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Indha file-la ella route-kum login + admin role venum
router.use(protect, authorize("admin"));

router.get("/stats", getStats);
router.get("/products", getAdminProducts);
router.get("/categories", getAllCategories);
router.get("/customers", getCustomers);

module.exports = router;