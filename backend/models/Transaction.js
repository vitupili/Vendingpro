const mongoose = require("mongoose");

const TransactionSchema = new mongoose.Schema(
  {
    paymentId: {type: String, default: null, index: true,},
    orderId: {type: String,required: true,index: true,},
    amunt: {type: Number,required: true,},
    method: {type: String,enum: ["UPI","CARD","NETBANKING","WALLET","CASH",],default: "UPI",},
    status: {type: String,enum: ["CREATED", "PENDING","SUCCESS", "FAILED","REFUNDED",],default: "CREATED",},},
  {    timestamps: true,}
);

module.exports = mongoose.model(  "Transaction", TransactionSchema);