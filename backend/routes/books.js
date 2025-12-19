const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const { readFile, writeFile } = require('../utils/fileOps');
const { authenticateToken, checkSubscription } = require('../middleware/authMiddleware');

const booksPath = path.join(__dirname, '../data/books.json');
const uploadsPath = path.join(__dirname, '../data/uploads.json');
const subscriptionsPath = path.join(__dirname, '../data/subscriptions.json');
const uploadDir = path.join(__dirname, '../uploads/books');

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    fileFilter: (req, file, cb) => {
        if (file.fieldname === 'pdf' && file.mimetype === 'application/pdf') {
            cb(null, true);
        } else if (file.fieldname === 'cover' && file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error(`Invalid file type for ${file.fieldname}`), false);
        }
    }
});

// Get All Approved Books (Public)
router.get('/', (req, res) => {
    const books = readFile(booksPath);
    const { search } = req.query;

    if (search) {
        const lowerSearch = search.toLowerCase();
        const filtered = books.filter(b =>
            b.title.toLowerCase().includes(lowerSearch) ||
            b.author.toLowerCase().includes(lowerSearch)
        );
        return res.json(filtered);
    }

    res.json(books);
});

// Upload Book (Auth Required)
router.post('/upload', authenticateToken, upload.fields([{ name: 'pdf', maxCount: 1 }, { name: 'cover', maxCount: 1 }]), (req, res) => {
    if (!req.files || !req.files['pdf']) {
        return res.status(400).json({ message: 'No PDF file uploaded' });
    }

    const { title, author } = req.body;

    // Process Cover Image
    let coverImage = 'https://placehold.co/300x450/004d40/FFF?text=No+Cover';
    if (req.files['cover']) {
        coverImage = '/uploads/books/' + req.files['cover'][0].filename;
    }

    const newUpload = {
        id: uuidv4(),
        uploaderId: req.user.id,
        uploaderName: req.user.username,
        title,
        author,
        filename: req.files['pdf'][0].filename,
        coverImage,
        path: req.files['pdf'][0].path,
        uploadedAt: new Date().toISOString(),
        status: 'pending' // pending, approved, rejected
    };

    const uploads = readFile(uploadsPath);
    uploads.push(newUpload);
    writeFile(uploadsPath, uploads);

    // Grant 24 hours free subscription
    const subscriptions = readFile(subscriptionsPath);
    const userSubIndex = subscriptions.findIndex(s => s.userId === req.user.id);
    const now = new Date();
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    if (userSubIndex >= 0) {
        const currentExpiry = new Date(subscriptions[userSubIndex].expiresAt);
        if (currentExpiry < tomorrow) {
            subscriptions[userSubIndex].expiresAt = tomorrow.toISOString();
        }
    } else {
        subscriptions.push({
            userId: req.user.id,
            expiresAt: tomorrow.toISOString()
        });
    }
    writeFile(subscriptionsPath, subscriptions);

    res.status(201).json({ message: 'Book uploaded for verification. 24h subscription granted!', bookId: newUpload.id });
});

// Stream Book Content (Auth + Subscription Required)
router.get('/read/:id', authenticateToken, checkSubscription, (req, res) => {
    const bookId = req.params.id;
    const books = readFile(booksPath);
    const book = books.find(b => b.id === bookId);

    if (!book) {
        return res.status(404).json({ message: 'Book not found' });
    }

    const filePath = path.join(uploadDir, book.filename);

    if (!fs.existsSync(filePath)) {
        return res.status(404).json({ message: 'File not found on server' });
    }

    // Stream
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${book.title}.pdf"`);

    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
});

module.exports = router;
