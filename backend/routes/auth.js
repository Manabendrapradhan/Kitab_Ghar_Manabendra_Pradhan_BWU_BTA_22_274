const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { readFile, writeFile } = require('../utils/fileOps');
const { SECRET_KEY } = require('../middleware/authMiddleware');

const usersPath = path.join(__dirname, '../data/users.json');

// Register
router.post('/register', async (req, res) => {
    const { username, password } = req.body; // Removed role input

    if (!username || !password) {
        return res.status(400).json({ message: 'Username and password are required' });
    }

    const users = readFile(usersPath);

    if (users.find(u => u.username === username)) {
        return res.status(400).json({ message: 'User already exists' });
    }

    // Role Logic: 1st User = Admin, All others = User
    const isFirstUser = users.length === 0;
    const role = isFirstUser ? 'admin' : 'user';

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = {
        id: uuidv4(),
        username,
        password: hashedPassword,
        role,
        createdAt: new Date().toISOString()
    };

    users.push(newUser);
    writeFile(usersPath, users);

    res.status(201).json({ message: `User registered successfully${isFirstUser ? ' as Admin' : ''}` });
});

// Login
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const users = readFile(usersPath);
    const user = users.find(u => u.username === username);

    if (!user) {
        return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
        return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, SECRET_KEY, { expiresIn: '1h' });

    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
});

module.exports = router;
