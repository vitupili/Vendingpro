const mongoose = require("mongoose");

const NotifySchema = new mongoose.Schema({
 emailid: {type:String}
},{timestamps:true});

module.exports = mongoose.model("Notify",NotifySchema);