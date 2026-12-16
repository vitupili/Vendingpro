const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Machine = require("../models/Machine");

const addToCart = async (req, res) => {  try {
    const {
      sessionId,
      machineId,
      productId,
    } = req.body;

    const quantity = Number(
      req.body.quantity || 1
    );

    console.log("ADD CART:", {
      sessionId,
      machineId,
      productId,
      quantity,
    });

    // -------------------------
    // Validation
    // -------------------------

    if (
      !sessionId ||
      !machineId ||
      !productId
    ) {
      return res.status(400).json({
        success: false,
        message:
          "sessionId, machineId and productId are required",
      });
    }

    if (quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid quantity",
      });
    }

    // -------------------------
    // Check Machine
    // -------------------------

    const machine =
      await Machine.findOne({
        machineId,
      });

    if (!machine) {
      return res.status(404).json({
        success: false,
        message:
          `Machine ${machineId} not found`,
      });
    }

    // -------------------------
    // Find Product
    // -------------------------

    const product =
      await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // -------------------------
    // Verify Product belongs
    // to Machine
    // -------------------------

    if (
      product.machineId.toString() !==
      machine._id.toString()
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Product does not belong to this machine",
      });
    }

    // -------------------------
    // Check Stock
    // -------------------------

    const stock =
      Number(product.stock);

    if (stock <= 0) {
      return res.status(400).json({
        success: false,
        message: "Product is out of stock",
      });
    }

    // -------------------------
    // Find / Create Cart
    // -------------------------

    let cart =
      await Cart.findOne({
        sessionId,
        machineId,
      });

    if (!cart) {
      cart = new Cart({
        sessionId,
        machineId,
        products: [],
        totalAmount: 0,
      });
    }

    // -------------------------
    // Existing Product
    // -------------------------

    const existingProduct =
      cart.products.find(
        (item) =>
          item.productId.toString() ===
          productId.toString()
      );

    if (existingProduct) {

      const newQuantity =
        existingProduct.quantity +
        quantity;

      if (newQuantity > stock) {
        return res.status(400).json({
          success: false,
          message:
            `Only ${stock} available`,
          availableStock: stock,
        });
      }

      existingProduct.quantity =
        newQuantity;

      existingProduct.total =
        newQuantity *
        Number(product.price);

    } else {

      if (quantity > stock) {
        return res.status(400).json({
          success: false,
          message:
            `Only ${stock} available`,
          availableStock: stock,
        });
      }

      cart.products.push({
        productId: product._id,

        name: product.name,

        price: Number(product.price),

        quantity,

        slotNumber: product.slot,

        total:
          quantity *
          Number(product.price),
      });
    }

    // -------------------------
    // Calculate Cart Total
    // -------------------------

    cart.totalAmount =
      cart.products.reduce(
        (sum, item) =>
          sum + Number(item.total),
        0
      );

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Product added to cart",
      cart,
    });

  } catch (error) {

    console.error(
      "ADD CART ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to add product to cart",
      error: error.message,
    });
  }
};
const increaseQuantity = async (
  req,
  res
) => {
  try {

    const {
      sessionId,
      machineId,
      productId,
    } = req.body;

    const cart =
      await Cart.findOne({
        sessionId,
        machineId,
      });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const cartProduct =
      cart.products.find(
        (item) =>
          item.productId.toString() ===
          productId.toString()
      );

    if (!cartProduct) {
      return res.status(404).json({
        success: false,
        message:
          "Product not found in cart",
      });
    }

    const product =
      await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const stock =
      Number(product.stock);

    // -------------------------
    // Check available stock
    // -------------------------

    if (
      cartProduct.quantity >= stock
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Maximum available quantity reached",
        availableStock: stock,
      });
    }

    // -------------------------
    // Increase
    // -------------------------

    cartProduct.quantity += 1;

    cartProduct.total =
      cartProduct.quantity *
      Number(cartProduct.price);

    // -------------------------
    // Recalculate Total
    // -------------------------

    cart.totalAmount =
      cart.products.reduce(
        (sum, item) =>
          sum + Number(item.total),
        0
      );

    await cart.save();

    return res.status(200).json({
      success: true,
      message:
        "Product quantity increased",
      cart,
    });

  } catch (error) {

    console.error(
      "INCREASE CART ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to increase quantity",
      error: error.message,
    });
  }
};
const decreaseQuantity = async (
  req,
  res
) => {
  try {

    const {
      sessionId,
      machineId,
      productId,
    } = req.body;

    const cart =
      await Cart.findOne({
        sessionId,
        machineId,
      });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const index =
      cart.products.findIndex(
        (item) =>
          item.productId.toString() ===
          productId.toString()
      );

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message:
          "Product not found in cart",
      });
    }

    const cartProduct =
      cart.products[index];

    // -------------------------
    // Quantity = 1
    // Remove product
    // -------------------------

    if (
      cartProduct.quantity <= 1
    ) {

      cart.products.splice(
        index,
        1
      );

    } else {

      cartProduct.quantity -= 1;

      cartProduct.total =
        cartProduct.quantity *
        Number(cartProduct.price);
    }

    // -------------------------
    // Recalculate total
    // -------------------------

    cart.totalAmount =
      cart.products.reduce(
        (sum, item) =>
          sum + Number(item.total),
        0
      );

    await cart.save();

    return res.status(200).json({
      success: true,
      message:
        "Product quantity decreased",
      cart,
    });

  } catch (error) {

    console.error(
      "DECREASE CART ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to decrease quantity",
      error: error.message,
    });
  }
};
const removeFromCart = async (
  req,
  res
) => {
  try {

    const {
      sessionId,
      machineId,
      productId,
    } = req.body;

    const cart =
      await Cart.findOne({
        sessionId,
        machineId,
      });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    cart.products =
      cart.products.filter(
        (item) =>
          item.productId.toString() !==
          productId.toString()
      );

    cart.totalAmount =
      cart.products.reduce(
        (sum, item) =>
          sum + Number(item.total),
        0
      );

    await cart.save();

    return res.status(200).json({
      success: true,
      message:
        "Product removed from cart",
      cart,
    });

  } catch (error) {

    console.error(
      "REMOVE CART ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to remove product",
      error: error.message,
    });
  }
};

const getCart = async (
  req,
  res
) => {
  try {

    const {
      sessionId,
      machineId,
    } = req.params;

    const cart =
      await Cart.findOne({
        sessionId,
        machineId,
      }).populate(
        "products.productId"
      );

    if (!cart) {
      return res.status(200).json({
        success: true,

        cart: {
          sessionId,
          machineId,
          products: [],
          totalAmount: 0,
        },
      });
    }

    return res.status(200).json({
      success: true,
      cart,
    });

  } catch (error) {

    console.error(
      "GET CART ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to get cart",
      error: error.message,
    });
  }
};

const clearCart = async (
  req,
  res
) => {
  try {

    const {
      sessionId,
      machineId,
    } = req.body;

    await Cart.findOneAndDelete({
      sessionId,
      machineId,
    });

    return res.status(200).json({
      success: true,
      message: "Cart cleared",
    });

  } catch (error) {

    console.error(
      "CLEAR CART ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to clear cart",
      error: error.message,
    });
  }
};

module.exports = {
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  getCart,
  clearCart,
};