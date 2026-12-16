const express= require('express');
const app= express();
const PORT= process.env.PORT || 3000;
const dotEnv= require('dotenv');
const mongoose= require('mongoose');
const path = require("path");
const machineRoutes= require('./routes/machineRoutes');
const productRoutes= require('./routes/productRoutes');
const userRoutes= require('./routes/userRoutes');
const cartRoutes =require("./routes/cartRoutes");
const checkoutRoutes =require("./routes/checkoutRoutes");
//const orderRoutes = require('./routes/orderRoutes')
const cors= require('cors');
dotEnv.config();

console.log(
  "Razorpay Key:",
  process.env.RAZORPAY_KEY_ID
);

console.log(
  "Razorpay Secret loaded:",
  !!process.env.RAZORPAY_KEY_SECRET
);
//const cors= require('cors');
//app.use(cors());
//console.log("process.env.MONGO_URI", process.env.MONGO_URI);
//console.log("process.env.PORT", process.env.PORT);

app.use(cors({
  origin: 'http://localhost:4000',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization','token']
}));


mongoose.connect(process.env.MONGO_URI).then(() => 
  {console.log("Connected to MongoDB")}).catch((err) => {console.log("Error connecting to MongoDB", err)});


app.use(express.json());
app.use('/api/users', userRoutes);
app.use('/api/machines', machineRoutes);
app.use('/api/products', productRoutes);
//app.use("/api/orders", orderRoutes);
app.use("/api/cart",cartRoutes);
app.use("/api/checkout",checkoutRoutes);

app.use("/api/uploads",  express.static(path.join(__dirname, "uploads"))
);




app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});