const contoller = require('../controllers/productController');
const verifyToken = require('../middlewares/verifyToken');
const express = require('express');
const router = express.Router();
const upload = require("../middlewares/upload");

router.get('/getAllProducts', contoller.getAllProducts);
router.get('/getProductById/:machineId', contoller.getProductById);
router.put('/updateProduct/:id',verifyToken, upload.single("image"), contoller.updateProduct);
router.post("/createProduct", verifyToken, upload.single("image"),  contoller.createProduct);
//router.get('/getProducts/:mid', contoller.getProductBymId);
module.exports = router;