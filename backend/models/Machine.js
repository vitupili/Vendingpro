const mongoose = require("mongoose");

const MachineSchema = new mongoose.Schema({
 machineId: {type:String, unique:true},
 name:String,
 location:String,
 status:String,
 ip:String,
 lastHeartbeat:Date,
 addedbyuser:{type:mongoose.Schema.Types.ObjectId, ref:"User"}
 
},{timestamps:true});

module.exports = mongoose.model("Machine",MachineSchema);