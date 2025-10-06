const express = require('express');
const { signup, login } = require('../controllers/authController');

const router = express.Router();

router.post('/signup', signup);
router.post('/login', login);
console.log("✅ auth.js routes loaded");  // ADD THIS

module.exports = router;
