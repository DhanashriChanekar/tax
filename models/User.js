const db = require('../db');

const User = {
    create: (data, callback) => {
        const query = `INSERT INTO users (username, name, email, password, country, income_bracket) 
                       VALUES (?, ?, ?, ?, ?, ?)`;
        db.query(query, [
            data.username,
            data.name,
            data.email,
            data.password,
            data.country,
            data.income_bracket
        ], callback);
    },

    findByUsername: (username, callback) => {
        const query = 'SELECT * FROM users WHERE username = ?';
        db.query(query, [username], callback);
    }
};

module.exports = User;
