const express = require("express");

const router = express.Router();

const {
  createCheckout,
  verifyPayment,
  paymentFailed,
  getOrder,
} = require("../controllers/checkoutController");

// Create checkout
router.post(
  "/create",
  createCheckout
);

// Verify Razorpay payment
router.post(
  "/verify-payment",
  verifyPayment
);

// Payment failed
router.post(
  "/payment-failed",
  paymentFailed
);

// Get order
router.get(
  "/order/:orderId",
  getOrder
);

module.exports = router;