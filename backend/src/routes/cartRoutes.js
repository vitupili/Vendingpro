const express = require("express");

const router = express.Router();

const {
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  getCart,
  clearCart,
} = require("../controllers/cartController");

// Add product
router.post(
  "/add",
  addToCart
);

// Increase quantity
router.post(
  "/increase",
  increaseQuantity
);

// Decrease quantity
router.post(
  "/decrease",
  decreaseQuantity
);

// Remove product
router.delete(
  "/remove",
  removeFromCart
);

// Get cart
router.get(
  "/:sessionId/:machineId",
  getCart
);

// Clear cart
router.delete(
  "/clear",
  clearCart
);

module.exports = router;
