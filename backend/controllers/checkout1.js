const crypto = require("crypto");
const Razorpay = require("razorpay");

const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Machine = require("../models/Machine");
const Order = require("../models/Order");
const Transaction = require("../models/Transaction");

// ==========================================
// RAZORPAY
// ==========================================

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});


// ==========================================
// CREATE CHECKOUT
// ==========================================

const createCheckout = async (req, res) => {
  try {

    const {
      sessionId,
      machineId,
    } = req.body;

    console.log("================================");
    console.log("CREATE CHECKOUT");
    console.log("Session:", sessionId);
    console.log("Machine:", machineId);
    console.log("================================");


    // ======================================
    // VALIDATION
    // ======================================

    if (!sessionId || !machineId) {

      return res.status(400).json({
        success: false,
        message:
          "sessionId and machineId are required",
      });

    }


    // ======================================
    // FIND MACHINE
    // ======================================

    const machine =
      await Machine.findOne({
        machineId: machineId,
      });

    if (!machine) {

      return res.status(404).json({
        success: false,
        message:
          `Machine ${machineId} not found`,
      });

    }


    // ======================================
    // FIND CART
    // ======================================

    const cart =
      await Cart.findOne({
        sessionId: sessionId,
        machineId: machineId,
      });

    if (!cart) {

      return res.status(404).json({
        success: false,
        message: "Cart not found",
      });

    }


    // ======================================
    // CHECK EMPTY CART
    // ======================================

    if (
      !cart.products ||
      cart.products.length === 0
    ) {

      return res.status(400).json({
        success: false,
        message: "Cart is empty",
      });

    }


    // ======================================
    // PREPARE ORDER PRODUCTS
    // ======================================

    const orderProducts = [];

    let totalAmount = 0;


    // ======================================
    // LOOP CART PRODUCTS
    // ======================================

    for (
      const cartProduct
      of cart.products
    ) {

      // ------------------------------------
      // FIND PRODUCT
      // ------------------------------------

      const product =
        await Product.findById(
          cartProduct.productId
        );

      if (!product) {

        return res.status(400).json({
          success: false,
          message:
            `Product ${cartProduct.name} not found`,
        });

      }


      // ------------------------------------
      // CHECK PRODUCT MACHINE
      // ------------------------------------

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


      // ------------------------------------
      // STOCK
      // ------------------------------------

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

          productId:
            product._id,

          availableStock:
            stock,

          requestedQuantity:
            quantity,
        });

      }


      // ------------------------------------
      // IMPORTANT
      // USE DATABASE PRICE
      // NOT FRONTEND PRICE
      // ------------------------------------

      const price =
        Number(product.price);


      const itemTotal =
        price * quantity;


      totalAmount += itemTotal;


      // ------------------------------------
      // ADD ORDER PRODUCT
      // ------------------------------------

      orderProducts.push({

        productId:
          product._id,

        name:
          product.name,

        price:
          price,

        quantity:
          quantity,

        total:
          itemTotal,

        slotNumber:
          product.slot,

        dispenseStatus:
          "WAITING",

        dispenseError:
          null,
      });

    }


    // ======================================
    // GENERATE ORDER ID
    // ======================================

    const orderId =
      `ORD-${Date.now()}-${Math.floor(
        Math.random() * 10000
      )}`;


    console.log(
      "Order ID:",
      orderId
    );

    console.log(
      "Total Amount:",
      totalAmount
    );


    // ======================================
    // CREATE ORDER
    // ======================================

    const order =
      await Order.create({

        orderId:

          orderId,

        products:

          orderProducts,

        amount:

          totalAmount,

        machineId:

          machineId,

        paymentStatus:

          "PENDING",

        dispenseStatus:

          "WAITING",

      });


    console.log(
      "Order created:",
      order._id
    );


    // ======================================
    // CREATE RAZORPAY ORDER
    // ======================================

    const razorpayOrder =
      await razorpay.orders.create({

        amount:
          Math.round(
            totalAmount * 100
          ),

        currency:
          "INR",

        receipt:
          orderId,

        notes: {

          orderId:
            orderId,

          machineId:
            machineId,

          sessionId:
            sessionId,

        },

      });


    console.log(
      "Razorpay Order:",
      razorpayOrder.id
    );


    // ======================================
    // SAVE RAZORPAY ORDER ID
    // ======================================

    order.razorpayOrderId =
      razorpayOrder.id;

    await order.save();


    // ======================================
    // CREATE TRANSACTION
    // ======================================

    const transaction =
      await Transaction.create({

        paymentId:
          null,

        orderId:
          order.orderId,

        amount:
          totalAmount,

        method:
          "UPI",

        status:
          "CREATED",

      });


    console.log(
      "Transaction created:",
      transaction._id
    );


    // ======================================
    // RESPONSE
    // ======================================

    return res.status(201).json({

      success:
        true,

      message:
        "Checkout created successfully",


      // ------------------------------------
      // ORDER
      // ------------------------------------

      order: {

        id:
          order._id,

        orderId:
          order.orderId,

        machineId:
          order.machineId,

        products:
          order.products,

        amount:
          order.amount,

        paymentStatus:
          order.paymentStatus,

        dispenseStatus:
          order.dispenseStatus,

      },


      // ------------------------------------
      // TRANSACTION
      // ------------------------------------

      transaction: {

        id:
          transaction._id,

        orderId:
          transaction.orderId,

        amount:
          transaction.amount,

        method:
          transaction.method,

        status:
          transaction.status,

      },


      // ------------------------------------
      // RAZORPAY
      // ------------------------------------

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

      success:
        false,

      message:
        "Failed to create checkout",

      error:
        error.message,

    });

  }
};


// ==========================================
// VERIFY PAYMENT
// ==========================================

const verifyPayment = async (
  req,
  res
) => {

  try {

    const {

      orderId,

      razorpay_order_id,

      razorpay_payment_id,

      razorpay_signature,

      sessionId,

    } = req.body;


    // ======================================
    // VALIDATION
    // ======================================

    if (

      !orderId ||

      !razorpay_order_id ||

      !razorpay_payment_id ||

      !razorpay_signature

    ) {

      return res.status(400).json({

        success:
          false,

        message:
          "Payment details are required",

      });

    }


    // ======================================
    // FIND ORDER
    // ======================================

    const order =
      await Order.findOne({
        orderId:
          orderId,
      });


    if (!order) {

      return res.status(404).json({

        success:
          false,

        message:
          "Order not found",

      });

    }


    // ======================================
    // CHECK RAZORPAY ORDER
    // ======================================

    if (

      order.razorpayOrderId !==
      razorpay_order_id

    ) {

      return res.status(400).json({

        success:
          false,

        message:
          "Razorpay order mismatch",

      });

    }


    // ======================================
    // GENERATE SIGNATURE
    // ======================================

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


    // ======================================
    // VERIFY SIGNATURE
    // ======================================

    if (

      generatedSignature !==
      razorpay_signature

    ) {

      order.paymentStatus =
        "FAILED";

      await order.save();


      await Transaction.findOneAndUpdate(

        {
          orderId:
            order.orderId,
        },

        {
          paymentId:
            razorpay_payment_id,

          status:
            "FAILED",
        }

      );


      return res.status(400).json({

        success:
          false,

        message:
          "Payment verification failed",

      });

    }


    // ======================================
    // PAYMENT SUCCESS
    // ======================================

    order.paymentStatus =
      "PAID";

    order.razorpayPaymentId =
      razorpay_payment_id;

    order.paymentSignature =
      razorpay_signature;


    await order.save();


    // ======================================
    // UPDATE TRANSACTION
    // ======================================

    await Transaction.findOneAndUpdate(

      {
        orderId:
          order.orderId,
      },

      {

        paymentId:
          razorpay_payment_id,

        amount:
          order.amount,

        method:
          "UPI",

        status:
          "SUCCESS",

      },

      {
        new:
          true,
      }

    );


    // ======================================
    // DEDUCT STOCK
    // ======================================

    for (
      const orderProduct
      of order.products
    ) {

      const result =
        await Product.updateOne(

          {
            _id:
              orderProduct.productId,

            stock:
              {
                $gte:
                  orderProduct.quantity,
              },

          },

          {
            $inc:
              {
                stock:
                  -orderProduct.quantity,
              },

          }

        );


      // ------------------------------------
      // STOCK UPDATE FAILED
      // ------------------------------------

      if (
        result.modifiedCount === 0
      ) {

        console.error(
          "STOCK UPDATE FAILED:",
          orderProduct.name
        );


        order.dispenseStatus =
          "FAILED";


        orderProduct.dispenseStatus =
          "FAILED";


        orderProduct.dispenseError =
          "Unable to deduct stock";


        await order.save();


        return res.status(409).json({

          success:
            false,

          message:
            "Payment successful but stock update failed",

          order:

            order,

        });

      }

    }


    // ======================================
    // CLEAR CART
    // ======================================

    if (sessionId) {

      await Cart.findOneAndDelete({

        sessionId:
          sessionId,

        machineId:
          order.machineId,

      });

    }


    // ======================================
    // FINAL RESPONSE
    // ======================================

    return res.status(200).json({

      success:
        true,

      message:
        "Payment successful",

      order: {

        orderId:
          order.orderId,

        machineId:
          order.machineId,

        amount:
          order.amount,

        products:
          order.products,

        paymentStatus:
          order.paymentStatus,

        dispenseStatus:
          order.dispenseStatus,

      },

    });


  } catch (error) {

    console.error(
      "VERIFY PAYMENT ERROR:",
      error
    );


    return res.status(500).json({

      success:
        false,

      message:
        "Payment verification failed",

      error:
        error.message,

    });

  }

};


// ==========================================
// PAYMENT FAILED
// ==========================================

const paymentFailed = async (
  req,
  res
) => {

  try {

    const {
      orderId,
      razorpay_payment_id,
    } = req.body;


    const order =
      await Order.findOne({
        orderId:
          orderId,
      });


    if (!order) {

      return res.status(404).json({

        success:
          false,

        message:
          "Order not found",

      });

    }


    order.paymentStatus =
      "FAILED";


    await order.save();


    await Transaction.findOneAndUpdate(

      {
        orderId:
          order.orderId,
      },

      {

        paymentId:
          razorpay_payment_id ||
          null,

        status:
          "FAILED",

      }

    );


    return res.status(200).json({

      success:
        true,

      message:
        "Payment marked as failed",

    });


  } catch (error) {

    console.error(
      "PAYMENT FAILED:",
      error
    );


    return res.status(500).json({

      success:
        false,

      message:
        "Unable to update payment",

      error:
        error.message,

    });

  }

};


// ==========================================
// GET ORDER
// ==========================================

const getOrder = async (
  req,
  res
) => {

  try {

    const {
      orderId,
    } = req.params;


    const order =
      await Order.findOne({

        orderId:
          orderId,

      }).populate(
        "products.productId"
      );


    if (!order) {

      return res.status(404).json({

        success:
          false,

        message:
          "Order not found",

      });

    }


    return res.status(200).json({

      success:
        true,

      order:

        order,

    });


  } catch (error) {

    console.error(
      "GET ORDER ERROR:",
      error
    );


    return res.status(500).json({

      success:
        false,

      message:
        "Failed to get order",

      error:
        error.message,

    });

  }

};


// ==========================================
// EXPORT
// ==========================================

module.exports = {

  createCheckout,

  verifyPayment,

  paymentFailed,

  getOrder,

};