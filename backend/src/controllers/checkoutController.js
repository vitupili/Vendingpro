const crypto = require("crypto");

const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Machine = require("../models/Machine");
const Order = require("../models/Order");
const Transaction =require("../models/Transaction");

// If using Razorpay
const Razorpay = require("razorpay");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const createCheckout = async (req, res) => {
  console.log("createcheckout");
  try {
    const {
      sessionId,
      machineId,
    } = req.body;

    console.log("CHECKOUT REQUEST:", {
      sessionId,
      machineId,
    });

    // --------------------------------
    // Validate
    // --------------------------------

    if (!sessionId || !machineId) {
      return res.status(400).json({
        success: false,
        message:
          "sessionId and machineId are required",
      });
    }

    // --------------------------------
    // Check Machine
    // --------------------------------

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

    // --------------------------------
    // Get Cart
    // --------------------------------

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

    // --------------------------------
    // Empty Cart
    // --------------------------------

    if (
      !cart.products ||
      cart.products.length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });
    }

    // --------------------------------
    // Validate Products
    // --------------------------------

    const orderProducts = [];

    let totalAmount = 0;

    for (const cartProduct of cart.products) {

      const product =
        await Product.findById(
          cartProduct.productId
        );

      if (!product) {
        return res.status(400).json({
          success: false,
          message:
            `Product ${cartProduct.name} no longer exists`,
        });
      }

      // --------------------------------
      // Check machine ownership
      // --------------------------------

      if (
        product.machineId.toString() !==
        machine._id.toString()
      ) {
        return res.status(400).json({
          success: false,
          message:
            `${product.name} does not belong to machine ${machineId}`,
        });
      }

      // --------------------------------
      // Current stock
      // --------------------------------

      const stock =
        Number(product.stock);

      const quantity =
        Number(cartProduct.quantity);

      if (quantity <= 0) {
        return res.status(400).json({
          success: false,
          message:
            `Invalid quantity for ${product.name}`,
        });
      }

      if (stock < quantity) {
        return res.status(400).json({
          success: false,
          message:
            `Only ${stock} ${product.name} available`,
          productId: product._id,
          availableStock: stock,
          requestedQuantity: quantity,
        });
      }

      // --------------------------------
      // Always use DB price
      // Don't trust frontend price
      // --------------------------------

      const price =
        Number(product.price);

      const itemTotal =
        price * quantity;

      totalAmount += itemTotal;

      orderProducts.push({
        productId: product._id,

        name: product.name,

        price,

        quantity,

        total: itemTotal,

        slotNumber: product.slot,

        dispenseStatus: "WAITING",

        dispenseError: null,
      });
    }

    // --------------------------------
    // Generate Order ID
    // --------------------------------

    const orderId =
      `ORD-${Date.now()}-${Math.floor(
        Math.random() * 10000
      )}`;

    // --------------------------------
    // Create Order
    // --------------------------------

    const order =
      await Order.create({
        orderId,

        products: orderProducts,

        amount: totalAmount,

        machineId,

        paymentStatus: "PENDING",

        dispenseStatus: "WAITING",
      });

    // --------------------------------
    // Create Razorpay Order
    // --------------------------------

    const razorpayOrder =
      await razorpay.orders.create({
        amount:
          Math.round(totalAmount * 100),

        currency: "INR",

        receipt: orderId,

        notes: {
          orderId,
          machineId,
          sessionId,
        },
      });

    // --------------------------------
    // Save Razorpay Order ID
    // --------------------------------

    order.razorpayOrderId =
      razorpayOrder.id;

    await order.save();

    // --------------------------------
    // Return to Frontend
    // --------------------------------

    return res.status(201).json({
      success: true,

      message:
        "Checkout created successfully",

      order: {
        _id: order._id,
        orderId: order.orderId,
        machineId: order.machineId,
        products: order.products,
        amount: order.amount,
        paymentStatus:
          order.paymentStatus,
        dispenseStatus:
          order.dispenseStatus,
      },

      razorpay: {
        orderId:
          razorpayOrder.id,

        amount:
          razorpayOrder.amount,

        currency:
          razorpayOrder.currency,

        key:
          process.env.RAZORPAY_KEY_ID,
      },
    });

  } catch (error) {

    console.error(
      "CREATE CHECKOUT ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to create checkout",
      error: error.message,
    });
  }
};

const verifyPayment = async (req, res) => {
  try {

    const {
      orderId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    // --------------------------------
    // Validation
    // --------------------------------

    if (
      !orderId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Payment details are required",
      });
    }

    // --------------------------------
    // Find Order
    // --------------------------------

    const order =
      await Order.findOne({
        orderId,
      });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // --------------------------------
    // Verify Razorpay Order
    // --------------------------------

    if (
      order.razorpayOrderId !==
      razorpay_order_id
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Razorpay order mismatch",
      });
    }

    // --------------------------------
    // Create Signature
    // --------------------------------

    const generatedSignature =
      crypto
        .createHmac(
          "sha256",
          process.env.RAZORPAY_KEY_SECRET
        )
        .update(
          razorpay_order_id +
          "|" +
          razorpay_payment_id
        )
        .digest("hex");

    // --------------------------------
    // Verify Signature
    // --------------------------------

    if (
      generatedSignature !==
      razorpay_signature
    ) {

      order.paymentStatus =
        "FAILED";

      await order.save();

      return res.status(400).json({
        success: false,
        message:
          "Payment verification failed",
      });
    }

    // --------------------------------
    // Payment Successful
    // --------------------------------

    order.paymentStatus = "PAID";

    order.razorpayPaymentId =
      razorpay_payment_id;

    order.paymentSignature =
      razorpay_signature;

    await order.save();

    // --------------------------------
    // Deduct Stock
    // --------------------------------

    for (
      const orderProduct
      of order.products
    ) {

      const result =
        await Product.updateOne(
          {
            _id:
              orderProduct.productId,

            stock: {
              $gte:
                orderProduct.quantity,
            },
          },
          {
            $inc: {
              stock:
                -orderProduct.quantity,
            },
          }
        );

      if (
        result.modifiedCount === 0
      ) {

        console.error(
          `Stock deduction failed for ${orderProduct.name}`
        );

        order.paymentStatus =
          "PAID";

        order.dispenseStatus =
          "FAILED";

        order.products.forEach(
          (item) => {
            if (
              item.productId.toString() ===
              orderProduct.productId.toString()
            ) {
              item.dispenseStatus =
                "FAILED";

              item.dispenseError =
                "Insufficient stock during payment processing";
            }
          }
        );

        await order.save();

        return res.status(409).json({
          success: false,
          message:
            "Payment successful but stock update failed",
          order,
        });
      }
    }

    // --------------------------------
    // Clear Cart
    // --------------------------------

    // We need sessionId to clear cart.
    // This can also be passed from frontend.
    if (req.body.sessionId) {

      await Cart.findOneAndDelete({
        sessionId:
          req.body.sessionId,

        machineId:
          order.machineId,
      });
    }

    // --------------------------------
    // Return Success
    // --------------------------------

    return res.status(200).json({
      success: true,

      message:
        "Payment verified successfully",

      order,
    });

  } catch (error) {

    console.error(
      "VERIFY PAYMENT ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Payment verification failed",
      error: error.message,
    });
  }
};

const getOrder = async (req, res) => {
  try {

    const {
      orderId,
    } = req.params;

    const order =
      await Order.findOne({
        orderId,
      }).populate(
        "products.productId"
      );

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });

  } catch (error) {

    console.error(
      "GET ORDER ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to get order",
      error: error.message,
    });
  }
};

const paymentFailed = async (
  req,
  res
) => {
  try {

    const {
      orderId,
    } = req.body;

    const order =
      await Order.findOne({
        orderId,
      });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    order.paymentStatus =
      "FAILED";

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Payment marked as failed",
      order,
    });

  } catch (error) {

    console.error(
      "PAYMENT FAILED ERROR:",
      error
    );

    return res.status(500).json({
      success: false,
      message:
        "Failed to update payment",
      error: error.message,
    });
  }
};

module.exports = {
  createCheckout,
  verifyPayment,
  paymentFailed,
  getOrder,
};

