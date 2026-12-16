const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const createUser = async (req, res) => {
    try {
        const { username, email, password } = req.body;
            const username1 = await User.findOne({ username });

            if(username1){
                return res.status(400).json({ message: "Username already exists" });
            }
            
            const email1 = await User.findOne({ email });
            if(email1){
                return res.status(400).json({ message: "Email already exists" });
            }
            //const salt = await bcrypt.genSalt(10);
            console.log("testpass");
            const hashedPassword = await bcrypt.hash(password, 10);
        console.log("testemaildone");
        const newUser = new User({ username, email, password: hashedPassword });
        const savedUser = await newUser.save();

        res.status(200).json({ message: "User created successfully", user: savedUser });
    } catch (err) {
        res.status(500).json({ message: "Error creating user", error: err });
    }
};

const getAllUsers = async (req, res) => {
    try {
        const users = await User.find();
        res.status(200).json({ message: "Users retrieved successfully", users });
    } catch (err) {
        res.status(500).json({ message: "Error retrieving users", error: err });
    }
};

const userLogin = async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
        res.status(200).json({ message: "Login successful", token, user });
    } catch (err) {
        res.status(500).json({ message: "Error during login", error: err });
    }
};

module.exports = {
    createUser,
    getAllUsers,
    userLogin
};
