const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { readFile, writeFile } = require('../utils/fileOps');
const { authenticateToken, isAdmin } = require('../middleware/authMiddleware');

const booksPath = path.join(__dirname, '../data/books.json');
const uploadsPath = path.join(__dirname, '../data/uploads.json');

// Get Pending Uploads
router.get('/pending', authenticateToken, isAdmin, (req, res) => {
    const uploads = readFile(uploadsPath);
    const pending = uploads.filter(u => u.status === 'pending');
    res.json(pending);
});

// Approve Book
router.post('/approve/:id', authenticateToken, isAdmin, (req, res) => {
    const uploads = readFile(uploadsPath);
    const books = readFile(booksPath);
    const uploadIndex = uploads.findIndex(u => u.id === req.params.id);

    if (uploadIndex === -1) {
        return res.status(404).json({ message: 'Upload request not found' });
    }

    const upload = uploads[uploadIndex];
    if (upload.status !== 'pending') {
        return res.status(400).json({ message: `Book is already ${upload.status}` });
    }

    // Move to books catalog (Reference the same file, or move file? "Only approved books appear")
    // We already have the file in uploads/books. We can just add it to books.json.
    // The requirement says: "Only approved books appear on the browsing page."

    // Updates status in uploads
    uploads[uploadIndex].status = 'approved';
    writeFile(uploadsPath, uploads);

    // Add to books.json
    books.push({
        id: upload.id,
        title: upload.title,
        author: upload.author,
        description: 'Uploaded by user: ' + upload.uploaderName,
        coverImage: upload.coverImage || 'https://placehold.co/300x450/004d40/FFF?text=No+Cover',
        filename: upload.filename,
        addedAt: new Date().toISOString()
    });
    writeFile(booksPath, books);

    res.json({ message: 'Book approved and published.' });
});

// Reject Book
router.post('/reject/:id', authenticateToken, isAdmin, (req, res) => {
    const uploads = readFile(uploadsPath);
    const uploadIndex = uploads.findIndex(u => u.id === req.params.id);

    if (uploadIndex === -1) {
        return res.status(404).json({ message: 'Upload request not found' });
    }

    uploads[uploadIndex].status = 'rejected';
    writeFile(uploadsPath, uploads);

    // Optionally delete the file? Requirement says "Delete inappropriate uploads" is an option.
    // Reject just keeps record. Delete removes it.

    res.json({ message: 'Book rejected.' });
});

// Delete Book (Upload)
router.delete('/delete/:id', authenticateToken, isAdmin, (req, res) => {
    const uploads = readFile(uploadsPath);
    const newUploads = uploads.filter(u => u.id !== req.params.id);

    if (newUploads.length === uploads.length) {
        return res.status(404).json({ message: 'Upload not found' });
    }

    // Try to remove file
    const upload = uploads.find(u => u.id === req.params.id);
    if (upload && upload.path && fs.existsSync(upload.path)) {
        try {
            fs.unlinkSync(upload.path);
        } catch (e) {
            console.error('Error deleting file:', e);
        }
    }

    writeFile(uploadsPath, newUploads);

    // Also remove from books.json if it exists there
    const books = readFile(booksPath);
    const newBooks = books.filter(b => b.id !== req.params.id);
    if (newBooks.length !== books.length) {
        writeFile(booksPath, newBooks);
    }

    res.json({ message: 'Book deleted successfully.' });
});

module.exports = router;
