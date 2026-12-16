const mongoose = require("mongoose");

const ProductSchema=new mongoose.Schema({
machineId:{type:mongoose.Schema.Types.ObjectId,   ref:"Machine"},
 name:String,
 price:Number,
 slot:String,
 stock:Number,
 image:String,
 addedbyuser:{type:mongoose.Schema.Types.ObjectId, ref:"User"},
 

});
module.exports = mongoose.model("Product",ProductSchema);

