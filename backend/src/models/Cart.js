const mongoose = require("mongoose");

const CartSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, index: true, },

    machineId: { type: String, required: true, index: true, },

    products:[
      {
        productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, },
        name: { type: String, required: true, },
        price: { type: Number, required: true, },
        quantity: { type: Number,    required: true,        min: 1,},
        slotNumber: {type: String,default: null, },
        total: {type: Number,required: true,},
      },
    ],

    totalAmount: {type: Number,default: 0,},
  },
  {    timestamps: true,}
);

// One cart for one session + one machine
CartSchema.index(
  {
    sessionId: 1,
    machineId: 1,
  },
  {
    unique: true,
  }
);

module.exports = mongoose.model(
  "Cart",
  CartSchema
);