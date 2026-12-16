const crypto = require("crypto");

const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Machine = require("../models/Machine");
const Order = require("../models/Order");
const Transaction = require("../models/Transaction");

// If using Razorpay
const razorpay = require("../config/razorpay");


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
    console.log("RAZORPAY ORDER CREATED:");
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
    console.log("RAZORPAY ORDER CREATED:");
    const orderProducts = [];

    let totalAmount = 0;

    for (const cartProduct of cart.products) {
   console.log("RAZORPAY ORDER CREATED:CSP",cartProduct.productId);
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
      console.log("RAZORPAY ORDER CREATED:CS");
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
      console.log("RAZORPAY ORDER CREATED:CS");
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
      console.log("RAZORPAY ORDER CREATED:DB");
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
console.log("RAZORPAY ORDER CREATED:co");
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
console.log("RAZORPAY ORDER CREATED:RZ");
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

      console.log("RAZORPAY ORDER CREATED:ID",razorpayOrder.id);
      

    await order.save();

    // --------------------------------
    // Return to Frontend
    // --------------------------------
console.log("RAZORPAY ORDER CREATED:IDorderid",order._id)
console.log("RAZORPAY ORDER CREATED:IDorderid",order.products)
console.log("RAZORPAY ORDER CREATED:IDorderid",razorpayOrder.id)
console.log("RAZORPAY ORDER CREATED:IDorderid",razorpayOrder.amount)
console.log("RAZORPAY ORDER CREATED:IDorderid",order.amount)
console.log("RAZORPAY ORDER CREATED:IDorderid",order.machineId)
console.log("RAZORPAY ORDER CREATED:IDorderid", order.paymentStatus)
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
    console.log("RAZORPAY ORDER CREATED:ERROR");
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
      sessionId,
    } = req.body;

    console.log("========== VERIFY PAYMENT ==========");
    console.log("orderId:", orderId);
    console.log("razorpay_order_id:", razorpay_order_id);
    console.log("razorpay_payment_id:", razorpay_payment_id);
    console.log("razorpay_signature:", razorpay_signature);
    console.log("sessionId:", sessionId);

    // 1. Validate request
    if (
      !orderId ||
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Missing Razorpay payment details",
      });
    }

    // 2. Find order
    const order = await Order.findOne({ orderId });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: `Order not found: ${orderId}`,
      });
    }

    console.log("Mongo Order:", order);

    // 3. Prevent duplicate verification
    if (order.paymentStatus === "PAID") {
      console.log("Payment already verified");

      return res.status(200).json({
        success: true,
        message: "Payment already verified",
        order,
      });
    }

    // 4. Verify Razorpay order ID
    if (order.razorpayOrderId !== razorpay_order_id) {
      console.error("Razorpay Order ID mismatch");
      console.error("DB:", order.razorpayOrderId);
      console.error("Received:", razorpay_order_id);

      order.paymentStatus = "FAILED";
      await order.save();

      return res.status(400).json({
        success: false,
        message: "Razorpay order ID mismatch",
      });
    }

    // 5. Generate signature
    const generatedSignature = crypto
      .createHmac(
        "sha256",
        process.env.RAZORPAY_KEY_SECRET
      )
      .update(
        razorpay_order_id + "|" + razorpay_payment_id
      )
      .digest("hex");

    console.log("Generated signature:", generatedSignature);
    console.log("Received signature:", razorpay_signature);

    // 6. Verify signature
    if (generatedSignature !== razorpay_signature) {
      console.error("Signature verification failed");

      order.paymentStatus = "FAILED";
      await order.save();

      return res.status(400).json({
        success: false,
        message: "Payment signature verification failed",
      });
    }

    // 7. Payment is verified
    order.paymentStatus = "PAID";
    order.razorpayPaymentId = razorpay_payment_id;
    order.paymentSignature = razorpay_signature;

    await order.save();

    console.log("Payment marked as PAID");

    // 8. Deduct stock
    for (const orderProduct of order.products) {
      console.log(
        `Deducting stock: ${orderProduct.productId}, Qty: ${orderProduct.quantity}`
      );

      const result = await Product.updateOne(
        {
          _id: orderProduct.productId,
          stock: {
            $gte: orderProduct.quantity,
          },
        },
        {
          $inc: {
            stock: -orderProduct.quantity,
          },
        }
      );

      console.log("Stock update result:", result);

      if (result.modifiedCount !== 1) {
        console.error(
          `Stock deduction failed for product ${orderProduct.productId}`
        );

        order.dispenseStatus = "FAILED";

        orderProduct.dispenseStatus = "FAILED";
        orderProduct.dispenseError =
          "Insufficient stock after payment";

        await order.save();

        return res.status(409).json({
          success: false,
          message:
            "Payment successful but stock update failed",
          order,
        });
      }
    }

    // 9. Mark dispense waiting
    order.dispenseStatus = "WAITING";

    for (const item of order.products) {
      item.dispenseStatus = "WAITING";
    }

    await order.save();

    // 10. Clear cart
    if (sessionId) {
      await Cart.findOneAndDelete({
        sessionId,
        machineId: order.machineId,
      });

      console.log("Cart cleared");
    }

    console.log("========== PAYMENT SUCCESS ==========");

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully",
      order,
    });

  } catch (error) {

    console.error("========== VERIFY PAYMENT ERROR ==========");
    console.error(error);
    console.error("Message:", error.message);
    console.error("Stack:", error.stack);

    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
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

