const express = require('express');
const router = express.Router();
const path = require('path');
const { readFile, writeFile } = require('../utils/fileOps');
const { authenticateToken } = require('../middleware/authMiddleware');

const subscriptionsPath = path.join(__dirname, '../data/subscriptions.json');

// Get My Subscription Status
router.get('/status', authenticateToken, (req, res) => {
    const subscriptions = readFile(subscriptionsPath);
    const sub = subscriptions.find(s => s.userId === req.user.id);

    if (!sub) {
        return res.json({ active: false, expiresAt: null });
    }

    const now = new Date();
    const active = new Date(sub.expiresAt) > now;

    res.json({ active, expiresAt: sub.expiresAt });
});

// Purchase Subscription (Mock)
router.post('/purchase', authenticateToken, (req, res) => {
    const { days = 30 } = req.body; // Default 30 days
    const subscriptions = readFile(subscriptionsPath);
    const userSubIndex = subscriptions.findIndex(s => s.userId === req.user.id);

    const now = new Date();
    let newExpiry;

    if (userSubIndex >= 0) {
        // Extend existing
        const currentExpiry = new Date(subscriptions[userSubIndex].expiresAt);
        const baseTime = currentExpiry > now ? currentExpiry : now;
        newExpiry = new Date(baseTime.getTime() + days * 24 * 60 * 60 * 1000);
        subscriptions[userSubIndex].expiresAt = newExpiry.toISOString();
    } else {
        // New sub
        newExpiry = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
        subscriptions.push({
            userId: req.user.id,
            expiresAt: newExpiry.toISOString()
        });
    }

    writeFile(subscriptionsPath, subscriptions);
    res.json({ message: 'Subscription purchased successfully!', expiresAt: newExpiry });
});

module.exports = router;
