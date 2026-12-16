const Machine = require("../models/Machine");
const User = require("../models/User");

 const createMachine = async (req, res) => {
    try {
        const { machineId, name, location, status, ip, lastHeartbeat } = req.body;
        
        const user= await  User.findById(req.user);

        const machine = await Machine.findOne({name});

        if (machine)
        {
           res.status(500).json({ message: "Machine name already exists unique" });  
        }
        
        const savedMachine = await Machine.create({ machineId, name, location, status, ip, lastHeartbeat, addedbyuser: user._id });

        res.status(200).json({ message: "Machine created successfully", machine: savedMachine });
    } catch (err) {
        res.status(500).json(err);
    }
};

const getAllMachines = async (req, res) => {
    try {
        const machines = await Machine.find();
        res.status(200).json({ message: "Machines retrieved successfully", machines });
    } catch (err) {
        res.status(500).json(err);
    }
};

 const getMachineById = async (req, res) => {
    try {
        const machine = await Machine.findById(req.params.id);
        res.status(200).json({ message: "Machine retrieved successfully", machine });
    } catch (err) {
        res.status(500).json(err);
    }
};

 const updateMachine = async (req, res) => {
    try {
        const updatedMachine = await Machine.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.status(200).json(updatedMachine);
    } catch (err) {
        res.status(500).json(err);
    }
};

 const deleteMachine = async (req, res) => {
    try {
        const deletedMachine = await Machine.findByIdAndDelete(req.params.id);
        res.status(200).json(deletedMachine);
    } catch (err) {
        res.status(500).json(err);
    }
};

module.exports = {
    createMachine,
    getAllMachines,
    getMachineById,
    updateMachine,
    deleteMachine
};