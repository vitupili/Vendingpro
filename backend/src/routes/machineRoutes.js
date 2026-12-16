const contoller = require('../controllers/machineController');
const express = require('express');
const verifyToken = require('../middlewares/verifyToken');
const router = express.Router();

router.post('/createMachine', verifyToken, contoller.createMachine);
router.get('/getAllMachines', contoller.getAllMachines);
router.get('/getMachineById/:id', contoller.getMachineById);
router.put('/updateMachine/:id', contoller.updateMachine);
router.delete('/deleteMachine/:id', contoller.deleteMachine);

module.exports = router;