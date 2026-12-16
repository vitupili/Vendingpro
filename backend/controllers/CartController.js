
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Machine = require("../models/Machine");

// =====================================================
// ADD TO CART
// =====================================================

const addToCart = async (req, res) => {
  try {
    const {
      sessionId,
      machineId,
      productId,
    } = req.body;

    const quantity = Number(req.body.quantity || 1);

    console.log("ADD CART:", {
      sessionId,
      machineId,
      productId,
      quantity,
    });

    if (!sessionId || !machineId || !productId) {
      return res.status(400).json({
        success: false,
        message: "sessionId, machineId and productId are required",
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Invalid quantity",
      });
    }

    const machine = await Machine.findOne({ machineId });

    if (!machine) {
      return res.status(404).json({
        success: false,
        message: `Machine ${machineId} not found`,
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    if (
      product.machineId.toString() !==
      machine._id.toString()
    ) {
      return res.status(400).json({
        success: false,
        message: "Product does not belong to this machine",
      });
    }

    const stock = Number(product.stock);

    if (stock <= 0) {
      return res.status(400).json({
        success: false,
        message: "Product is out of stock",
      });
    }

    let cart = await Cart.findOne({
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

    const existingProduct = cart.products.find(
      (item) =>
        item.productId.toString() === productId.toString()
    );

    if (existingProduct) {
      // FIX: Replace quantity instead of adding it again.
      const newQuantity = quantity;

      if (newQuantity > stock) {
        return res.status(400).json({
          success: false,
          message: `Only ${stock} available`,
          availableStock: stock,
        });
      }

      existingProduct.quantity = newQuantity;
      existingProduct.total =
        newQuantity * Number(product.price);

    } else {
      if (quantity > stock) {
        return res.status(400).json({
          success: false,
          message: `Only ${stock} available`,
          availableStock: stock,
        });
      }

      cart.products.push({
        productId: product._id,
        name: product.name,
        price: Number(product.price),
        quantity,
        slotNumber: product.slot,
        total: quantity * Number(product.price),
      });
    }

    cart.totalAmount = cart.products.reduce(
      (sum, item) => sum + Number(item.total),
      0
    );

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Product added to cart",
      cart,
    });

  } catch (error) {
    console.error("ADD CART ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to add product to cart",
      error: error.message,
    });
  }
};

// =====================================================
// INCREASE QUANTITY
// =====================================================

const increaseQuantity = async (req, res) => {
  try {
    const {
      sessionId,
      machineId,
      productId,
    } = req.body;

    const cart = await Cart.findOne({
      sessionId,
      machineId,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const cartProduct = cart.products.find(
      (item) =>
        item.productId.toString() === productId.toString()
    );

    if (!cartProduct) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart",
      });
    }

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const stock = Number(product.stock);

    if (cartProduct.quantity >= stock) {
      return res.status(400).json({
        success: false,
        message: "Maximum available quantity reached",
        availableStock: stock,
      });
    }

    cartProduct.quantity += 1;

    cartProduct.total =
      cartProduct.quantity * Number(cartProduct.price);

    cart.totalAmount = cart.products.reduce(
      (sum, item) => sum + Number(item.total),
      0
    );

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Product quantity increased",
      cart,
    });

  } catch (error) {
    console.error("INCREASE CART ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to increase quantity",
      error: error.message,
    });
  }
};

// =====================================================
// DECREASE QUANTITY
// =====================================================

const decreaseQuantity = async (req, res) => {
  try {
    const {
      sessionId,
      machineId,
      productId,
    } = req.body;

    const cart = await Cart.findOne({
      sessionId,
      machineId,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    const index = cart.products.findIndex(
      (item) =>
        item.productId.toString() === productId.toString()
    );

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: "Product not found in cart",
      });
    }

    const cartProduct = cart.products[index];

    if (cartProduct.quantity <= 1) {
      cart.products.splice(index, 1);
    } else {
      cartProduct.quantity -= 1;

      cartProduct.total =
        cartProduct.quantity * Number(cartProduct.price);
    }

    cart.totalAmount = cart.products.reduce(
      (sum, item) => sum + Number(item.total),
      0
    );

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Product quantity decreased",
      cart,
    });

  } catch (error) {
    console.error("DECREASE CART ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to decrease quantity",
      error: error.message,
    });
  }
};

// =====================================================
// REMOVE CART ITEM
// =====================================================

const removeFromCart = async (req, res) => {
  try {
    const {
      sessionId,
      machineId,
      productId,
    } = req.body;

    const cart = await Cart.findOne({
      sessionId,
      machineId,
    });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });
    }

    cart.products = cart.products.filter(
      (item) =>
        item.productId.toString() !== productId.toString()
    );

    cart.totalAmount = cart.products.reduce(
      (sum, item) => sum + Number(item.total),
      0
    );

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Product removed from cart",
      cart,
    });

  } catch (error) {
    console.error("REMOVE CART ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to remove product",
      error: error.message,
    });
  }
};

// =====================================================
// GET CART
// =====================================================

const getCart = async (req, res) => {
  try {
    const {
      sessionId,
      machineId,
    } = req.params;

    const cart = await Cart.findOne({
      sessionId,
      machineId,
    }).populate("products.productId");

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
    console.error("GET CART ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get cart",
      error: error.message,
    });
  }
};

// =====================================================
// CLEAR CART
// =====================================================

const clearCart = async (req, res) => {
  try {
    const {
      sessionId,
      machineId,
    } = req.body;

    if (!sessionId || !machineId) {
      return res.status(400).json({
        success: false,
        message: "sessionId and machineId are required",
      });
    }

    await Cart.findOneAndDelete({
      sessionId,
      machineId,
    });

    return res.status(200).json({
      success: true,
      message: "Cart cleared",
    });

  } catch (error) {
    console.error("CLEAR CART ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to clear cart",
      error: error.message,
    });
  }
};

// =====================================================
// EXPORT CONTROLLERS
// =====================================================

module.exports = {
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
  getCart,
  clearCart,
};
