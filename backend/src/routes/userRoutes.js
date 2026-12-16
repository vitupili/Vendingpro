const contoller = require('../controllers/userController');
const express = require('express');
const router = express.Router();

router.post('/createUser', contoller.createUser);
router.get('/getAllUsers', contoller.getAllUsers);
router.post('/login', contoller.userLogin);

module.exports = router;