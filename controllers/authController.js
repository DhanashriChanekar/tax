const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Signup
exports.signup = async (req, res) => {
    const { username, name, email, password, country, income_bracket } = req.body;

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        User.create({ username, name, email, password: hashedPassword, country, income_bracket }, (err, result) => {
            if (err) return res.status(500).json({ success: false, message: 'Error registering user' });
            res.status(201).json({ success: true, message: 'User registered successfully' });
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error processing signup' });
    }
};

// Login
exports.login = (req, res) => {
    const { username, password } = req.body;

    User.findByUsername(username, async (err, results) => {
        if (err) return res.status(500).json({ success: false, message: 'Server error' });
        if (results.length === 0) return res.status(404).json({ success: false, message: 'User not found' });

        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

        const token = jwt.sign(
            { id: user.id, username: user.username },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.status(200).json({ success: true, message: 'Login successful', token });
    });
};
