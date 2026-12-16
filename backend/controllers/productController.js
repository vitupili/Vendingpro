const Product = require("../models/Product");
const Machine= require("../models/Machine");
const User = require("../models/User");
const multer = require("multer");

const createProduct = async (req, res) => {
  try {
    console.log("BODY:", req.body);
    console.log("FILE:", req.file);

    const { name, price, slot, stock, machineId, } = req.body;

    const user= await  User.findById(req.user);


    // Validate required fields
    if (!name || price === undefined || !slot || !machineId) {
      return res.status(400).json({
        message: "name, price, slot and machineId are required",
      });
    }

    // Check machine exists
    const machine = await Machine.findById(machineId);

    if (!machine) {
      return res.status(404).json({ message: "Machine not found", });
    }

    // Image filename
    const image = req.file ? req.file.filename : undefined;

    // Create product
    const newProduct = new Product({
      name,
      price,
      image,
      slot,
      stock: stock || 0,
      machineId,
      addedbyuser: user._id
    });

    const savedProduct = await newProduct.save();

    return res.status(201).json({
      message: "Product created successfully",
      product: savedProduct,
    });
  } catch (error) {
    console.error("Create Product Error:", error);

    return res.status(500).json({
      message: "Failed to create product",
      error: error.message,
    });
  }
};




const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().populate("machineId");
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json(err);
  }
};

const getProductById = async (req, res) => {
  try {
    const { machineId } = req.params;
       console.log("Machine ID from URL:", machineId);

    // Find machine using business machine ID
    const machine = await Machine.findOne({
      machineId: machineId,
    });

console.log("machine",machine)


    if (!machine) {
      
      return res.status(404).json({
        success: false,
        message: `Machine ${machineId} not found`,
      });
    }

    // Find products belonging to this machine
    const products = await Product.find({
      machineId: machine._id,
    }).populate("machineId");

    return res.status(200).json(products);

  } catch (error) {
    console.error("getProductsByMachine:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get machine products",
      error: error.message,
    });
  }
};





const getProductBymId =  async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate("machineId");
    res.status(200).json(product);
  } catch (err) {
    res.status(500).json(err);
  }
};

const updateProduct = async (req, res) => {
  try {
    console.log("Update Product Request Body:", req.body);
    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json(updatedProduct);
  } catch (err) {
    res.status(500).json(err);
  }
}
module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct
};