const jwt = require('jsonwebtoken');
const { readFile } = require('../utils/fileOps');
const path = require('path');

const SECRET_KEY = 'super_secret_key_for_ebook_system'; // In production use .env

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    jwt.verify(token, SECRET_KEY, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Access denied. Admins only.' });
    }
};

const checkSubscription = (req, res, next) => {
    // Admin bypass
    if (req.user.role === 'admin') return next();

    const subsPath = path.join(__dirname, '../data/subscriptions.json');
    const uploadsPath = path.join(__dirname, '../data/uploads.json'); // Check if they uploaded a book

    const subscriptions = readFile(subsPath);
    const userSub = subscriptions.find(sub => sub.userId === req.user.id);

    // Rule 1: Paid subscription active
    const now = new Date();
    if (userSub && new Date(userSub.expiresAt) > now) {
        return next();
    }

    // Rule 2: Uploaded a new book (24h free access)
    // We check if they have any approved upload in the last 24 hours? 
    // Or just "After uploading, they receive 24 hours of free subscription."
    // This implies when they upload, we should UPDATE their subscription.
    // So here we only check the subscription validity. 
    // If the upload logic updates the subscription correctly, we don't need complex logic here.

    // But let's double check if they have a temp grant that wasn't written to subs? 
    // Better to handle "granting" time at the moment of upload/purchase.

    return res.status(403).json({ message: 'Active subscription required.' });
};

module.exports = { authenticateToken, isAdmin, checkSubscription, SECRET_KEY };
