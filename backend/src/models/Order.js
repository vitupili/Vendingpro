const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
    },

    products: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
          required: true,
        },

        name: {
          type: String,
          required: true,
        },

        price: {
          type: Number,
          required: true,
        },

        quantity: {
          type: Number,
          required: true,
          min: 1,
        },

        total: {
          type: Number,
          required: true,
        },

        slotNumber: {
          type: String,
          default: null,
        },

        dispenseStatus: {
          type: String,
          enum: [
            "WAITING",
            "DISPENSING",
            "SUCCESS",
            "FAILED",
          ],
          default: "WAITING",
        },

        dispenseError: {
          type: String,
          default: null,
        },
      },
    ],

    amount: {
      type: Number,
      required: true,
    },

    machineId: {
      type: String,
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: [
        "PENDING",
        "PAID",
        "FAILED",
        "REFUNDED",
      ],
      default: "PENDING",
    },

    dispenseStatus: {
      type: String,
      enum: [
        "WAITING",
        "SUCCESS",
        "FAILED",
      ],
      default: "WAITING",
    },

    razorpayOrderId: {
      type: String,
      default: null,
    },

    razorpayPaymentId: {
      type: String,
      default: null,
    },

    paymentSignature: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "Order",
  OrderSchema
);