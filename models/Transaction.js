const db = require('../db');

const Transaction = {
    create: (data, callback) => {
        const query = `INSERT INTO transactions 
                       (user_id, type, description, amount, category, date, notes) 
                       VALUES (?, ?, ?, ?, ?, ?, ?)`;
        db.query(query, [
            data.user_id,
            data.type,
            data.description, 
            data.amount,
            data.category,
            data.date,
            data.notes || null
        ], callback);
    },

    findByUser: (userId, callback) => {
        const query = 'SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC';
        db.query(query, [userId], callback);
    }
};

module.exports = Transaction;
