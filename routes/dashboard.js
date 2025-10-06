const express = require('express');
const { getMonthlySummary, getIncomeVsExpense, getExpenseBreakdown } = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/monthly-summary', authMiddleware, getMonthlySummary);
router.get('/income-vs-expense', authMiddleware, getIncomeVsExpense);
router.get('/expense-breakdown', authMiddleware, getExpenseBreakdown);

module.exports = router;
