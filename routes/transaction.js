const express = require('express');
const { addIncome, addExpense, getTransactions } = require('../controllers/transactionController');
const authenticateToken = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/income', authenticateToken, addIncome);
router.post('/expense', authenticateToken, addExpense);
router.get('/', authenticateToken, getTransactions);

module.exports = router;
