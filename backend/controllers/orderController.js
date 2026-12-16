import Order from "../models/Order.js";
import Product from "../models/Product.js";
import crypto from "crypto";

/*
|--------------------------------------------------------------------------
| Generate Order ID
|--------------------------------------------------------------------------
*/
const generateOrderId = () => {
  const timestamp = Date.now();
  const random = crypto.randomBytes(3).toString("hex").toUpperCase();

  return `ORD-${timestamp}-${random}`;
};


/*
|--------------------------------------------------------------------------
| CREATE ORDER
|--------------------------------------------------------------------------
| POST /api/orders
|
| Body:
| {
|   "machineId": "VM001",
|   "products": [
|     {
|       "productId": "665...",
|       "quantity": 2
|     },
|     {
|       "productId": "666...",
|       "quantity": 1
|     }
|   ],
|   "paymentMethod": "UPI"
| }
|--------------------------------------------------------------------------
*/
export const createOrder = async (req, res) => {
  try {
    const {
      machineId,
      products,
      paymentMethod = "UPI",
    } = req.body;

    // Validate machine
    if (!machineId) {
      return res.status(400).json({
        success: false,
        message: "machineId is required",
      });
    }

    // Validate products
    if (!products || !Array.isArray(products) || products.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one product is required",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Get products belonging to this machine
    |--------------------------------------------------------------------------
    */
    const productIds = products.map((item) => item.productId);

    const dbProducts = await Product.find({
      _id: { $in: productIds },
      machineId: machineId,
    });

    if (dbProducts.length !== productIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more products do not belong to this machine",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Build order products
    |--------------------------------------------------------------------------
    */
    const orderProducts = [];

    let totalAmount = 0;

    for (const item of products) {
      const product = dbProducts.find(
        (p) => p._id.toString() === item.productId.toString()
      );

      if (!product) {
        return res.status(400).json({
          success: false,
          message: `Product not found: ${item.productId}`,
        });
      }

      const quantity = Number(item.quantity);

      if (!quantity || quantity < 1) {
        return res.status(400).json({
          success: false,
          message: `Invalid quantity for ${product.name}`,
        });
      }

      /*
      |--------------------------------------------------------------------------
      | Check machine stock
      |--------------------------------------------------------------------------
      */
      if (product.stock < quantity) {
        return res.status(400).json({
          success: false,
          message: `${product.name} is out of stock`,
          availableStock: product.stock,
          requestedQuantity: quantity,
        });
      }

      const price = product.offerPrice || product.price;

      const itemTotal = price * quantity;

      totalAmount += itemTotal;

      orderProducts.push({
        productId: product._id,
        name: product.name,
        price: price,
        quantity: quantity,
        total: itemTotal,

        // If your Product has slotNumber
        slotNumber: product.slotNumber || null,

        dispenseStatus: "WAITING",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Create Order
    |--------------------------------------------------------------------------
    */
    const order = await Order.create({
      orderId: generateOrderId(),

      machineId: machineId,

      products: orderProducts,

      amount: totalAmount,

      paymentStatus: "PENDING",

      dispenseStatus: "WAITING",

      paymentMethod: paymentMethod,
    });

    /*
    |--------------------------------------------------------------------------
    | Return order
    |--------------------------------------------------------------------------
    */
    return res.status(201).json({
      success: true,
      message: "Order created successfully",

      order: {
        id: order._id,
        orderId: order.orderId,
        machineId: order.machineId,
        products: order.products,
        amount: order.amount,
        paymentStatus: order.paymentStatus,
        dispenseStatus: order.dispenseStatus,
        paymentMethod: order.paymentMethod,
      },
    });

  } catch (error) {
    console.error("Create Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create order",
      error: error.message,
    });
  }
};


/*
|--------------------------------------------------------------------------
| GET ORDER BY ORDER ID
|--------------------------------------------------------------------------
| GET /api/orders/:orderId
|--------------------------------------------------------------------------
*/
export const getOrderById = async (req, res) => {
  try {
    const { orderId } = req.params;

    const order = await Order.findOne({
      orderId,
    }).populate("products.productId");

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
    console.error("Get Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get order",
      error: error.message,
    });
  }
};


/*
|--------------------------------------------------------------------------
| GET ORDERS BY MACHINE
|--------------------------------------------------------------------------
| GET /api/orders/machine/:machineId
|--------------------------------------------------------------------------
*/
export const getOrdersByMachine = async (req, res) => {
  try {
    const { machineId } = req.params;

    if (!machineId) {
      return res.status(400).json({
        success: false,
        message: "machineId is required",
      });
    }

    const orders = await Order.find({
      machineId,
    })
      .populate("products.productId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      machineId,
      count: orders.length,
      orders,
    });

  } catch (error) {
    console.error("Get Machine Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get machine orders",
      error: error.message,
    });
  }
};


/*
|--------------------------------------------------------------------------
| GET PENDING ORDERS FOR MACHINE
|--------------------------------------------------------------------------
| GET /api/orders/machine/:machineId/pending
|--------------------------------------------------------------------------
*/
export const getPendingOrdersByMachine = async (req, res) => {
  try {
    const { machineId } = req.params;

    const orders = await Order.find({
      machineId,
      paymentStatus: "PAID",
      dispenseStatus: {
        $in: ["WAITING", "DISPENSING"],
      },
    })
      .sort({ createdAt: 1 })
      .limit(20);

    return res.status(200).json({
      success: true,
      machineId,
      count: orders.length,
      orders,
    });

  } catch (error) {
    console.error("Pending Machine Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get pending orders",
      error: error.message,
    });
  }
};


/*
|--------------------------------------------------------------------------
| UPDATE PAYMENT STATUS
|--------------------------------------------------------------------------
| PUT /api/orders/:orderId/payment
|--------------------------------------------------------------------------
*/
export const updatePaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { paymentStatus, paymentId } = req.body;

    const allowedStatuses = [
      "PENDING",
      "PAID",
      "FAILED",
      "REFUNDED",
    ];

    if (!allowedStatuses.includes(paymentStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment status",
      });
    }

    const order = await Order.findOne({
      orderId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    order.paymentStatus = paymentStatus;

    if (paymentId) {
      order.paymentId = paymentId;
    }

    if (paymentStatus === "PAID") {
      order.paidAt = new Date();
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Payment status updated",
      order,
    });

  } catch (error) {
    console.error("Payment Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update payment status",
      error: error.message,
    });
  }
};


/*
|--------------------------------------------------------------------------
| UPDATE DISPENSE STATUS
|--------------------------------------------------------------------------
| PUT /api/orders/:orderId/dispense
|--------------------------------------------------------------------------
| Body:
|
| {
|   "productId": "...",
|   "status": "SUCCESS"
| }
|--------------------------------------------------------------------------
*/
export const updateDispenseStatus = async (req, res) => {
  try {
    const { orderId } = req.params;

    const {
      productId,
      status,
      dispenseError,
    } = req.body;

    const allowedStatuses = [
      "WAITING",
      "DISPENSING",
      "SUCCESS",
      "FAILED",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid dispense status",
      });
    }

    const order = await Order.findOne({
      orderId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | Update individual product
    |--------------------------------------------------------------------------
    */
    if (productId) {
      const item = order.products.find(
        (p) => p.productId.toString() === productId.toString()
      );

      if (!item) {
        return res.status(404).json({
          success: false,
          message: "Product not found in order",
        });
      }

      item.dispenseStatus = status;

      if (dispenseError) {
        item.dispenseError = dispenseError;
      }
    }

    /*
    |--------------------------------------------------------------------------
    | Calculate overall order dispense status
    |--------------------------------------------------------------------------
    */
    const statuses = order.products.map(
      (item) => item.dispenseStatus
    );

    if (statuses.every((s) => s === "SUCCESS")) {
      order.dispenseStatus = "SUCCESS";
      order.dispensedAt = new Date();
    } else if (statuses.some((s) => s === "FAILED")) {
      order.dispenseStatus = "FAILED";
    } else if (statuses.some((s) => s === "DISPENSING")) {
      order.dispenseStatus = "DISPENSING";
    } else {
      order.dispenseStatus = "WAITING";
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Dispense status updated",
      order,
    });

  } catch (error) {
    console.error("Dispense Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update dispense status",
      error: error.message,
    });
  }
};


/*
|--------------------------------------------------------------------------
| GET MACHINE STATISTICS
|--------------------------------------------------------------------------
| GET /api/orders/machine/:machineId/stats
|--------------------------------------------------------------------------
*/
export const getMachineOrderStats = async (req, res) => {
  try {
    const { machineId } = req.params;

    const stats = await Order.aggregate([
      {
        $match: {
          machineId: machineId,
        },
      },

      {
        $group: {
          _id: "$paymentStatus",

          count: {
            $sum: 1,
          },

          amount: {
            $sum: "$amount",
          },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      machineId,
      stats,
    });

  } catch (error) {
    console.error("Machine Stats Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get machine statistics",
      error: error.message,
    });
  }
};