const express = require("express");
const {
  createOrder, getMyOrders, getOrderById, getAllOrders, updateOrderStatus, cancelMyOrder,
} = require("../controllers/orderController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect); // ella order routes-kum login venum

router.post("/", createOrder);
router.get("/my-orders", getMyOrders); // "/:id"-ku munnadi irukkanum
router.get("/", authorize("admin"), getAllOrders);
router.get("/:id", getOrderById);
router.patch("/:id/cancel", cancelMyOrder);
router.patch("/:id/status", authorize("admin"), updateOrderStatus);

module.exports = router;