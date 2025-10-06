const Transaction = require('../models/Transaction');

// Add Income
exports.addIncome = async (req, res) => {
    try {
        const { description, category, amount, date, notes } = req.body; 
        const user_id = req.user.id;

        Transaction.create(
            { user_id, type: 'income', description, category, amount, date, notes },
            (err, result) => {
                if (err) {
                    console.error('DB Error:', err);
                    return res.status(500).json({
                        success: false,
                        message: 'Error adding income',
                        error: err.message
                    });
                }
                res.status(201).json({
                    transactionId: result.insertId,
                    success: true,
                    message: 'Income added successfully'
                    
                });
            }
        );
    } catch (error) {
        console.error('Controller Error:', error);
        res.status(500).json({
            success: false,
            message: 'Unexpected error',
            error: error.message
        });
    }
};


// Add Expense
exports.addExpense = async (req, res) => {
    try {
        const { description, category, amount, date, notes } = req.body; 
        const user_id = req.user.id;

        Transaction.create(
            { user_id, type: 'expense', description, category, amount, date, notes },
            (err, result) => {
                if (err) {
                    console.error('DB Error:', err);
                    return res.status(500).json({
                        success: false,
                        message: 'Error adding expense',
                        error: err.message
                    });
                }
                res.status(201).json({
                    success: true,
                    message: 'Expense added successfully',
                    transactionId: result.insertId
                });
            }
        );
    } catch (error) {
        console.error('Controller Error:', error);
        res.status(500).json({
            success: false,
            message: 'Unexpected error',
            error: error.message
        });
    }
};

// Get User Transactions
exports.getTransactions = (req, res) => {
    const user_id = req.user.id;

    Transaction.findByUser(user_id, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Error fetching transactions' });
        res.json({ success: true, transactions: results });
    });
};
