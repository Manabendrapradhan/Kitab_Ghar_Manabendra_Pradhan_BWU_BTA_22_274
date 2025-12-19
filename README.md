# Kitab Ghar - Premium E-Book Management System

## 📚 Project Overview
**Kitab Ghar** is a full-stack E-Book Management System built with **Node.js** and **Vanilla HTML/CSS/JS**. It features a premium, responsive UI, secure authentication, file-based database (JSON), and role-based access control (Admin/User).

## ✨ Features
- **Premium UI/UX**: Glassmorphism design, vibrant gradients, and responsive grid layout.
- **User Authentication**: Secure Login/Register with JWT sessions and password hashing.
- **Role-Based Access**:
  - **Admin**: Approve/Reject book uploads, manage content.
  - **User**: Browse books, purchase subscriptions, upload books.
- **Book Management**:
  - Upload PDF books (with Cover Images).
  - Secure Reading Mode (Prevent direct downloads).
  - Search functionality.
- **Subscription Model**:
  - Users need a subscription to read.
  - Uploading a book grants **24 hours free access**.
  - Mock payment gateway for purchasing access.
- **File System Storage**: No external database required. All data stored in local JSON files.

## 🛠️ Tech Stack
- **Frontend**: HTML5, CSS3 (Variables, Flexbox/Grid), JavaScript (ES6+).
- **Backend**: Node.js, Express.js.
- **Storage**: JSON Files (`users.json`, `books.json`, etc.).
- **Security**: `bcryptjs` (Hashing), `jsonwebtoken` (Auth), `multer` (File Uploads).

## 🚀 Installation & Run

1.  **Prerequisites**: Ensure [Node.js](https://nodejs.org/) is installed.

2.  **Navigate to Backend**:
    ```bash
    cd backend
    ```

3.  **Install Dependencies**:
    ```bash
    npm install
    ```

4.  **Start Server**:
    ```bash
    npm run dev
    # OR
    node server.js
    ```

5.  **Access the App**:
    Open [http://localhost:5000](http://localhost:5000) in your browser.

## 📂 Project Structure
```
kitab-ghar/
├── backend/
│   ├── data/               # JSON Database files (users, books, etc.)
│   ├── middleware/         # Auth & Subscription checks
│   ├── routes/             # API Endpoints (auth, books, admin)
│   ├── uploads/            # Stored PDFs and Images
│   └── server.js           # Main Entry Point
└── frontend/
    ├── index.html          # Home Page
    ├── login.html          # Auth Page
    ├── upload.html         # Book Upload
    ├── admin.html          # Admin Dashboard
    ├── read.html           # Secure PDF Viewer
    └── styles.css          # Premium Styling
```

## 📖 Usage Guide

### 1. User Registration
- Go to **Login / Join**.
- The **First User** registered automatically becomes the **Admin**.
- All subsequent users are regular **Users**.

### 2. Uploading Books
- Login as a User.
- Click **Upload Book**.
- Provide Title, Author, Cover Image, and PDF.
- **Benefit**: You get 24 hours of free subscription immediately!

### 3. Admin Approval
- Login as Admin.
- Go to **Admin** dashboard (link in navbar).
- Approve or Reject pending uploads.
- Only approved books appear on the Home Page.

### 4. Reading Books
- Click "Read Now" on any book.
- System checks your Subscription status.
- If active, the PDF opens in a secure embedded viewer.

## 🔒 Security Notes
- Passwords are hashed using `bcrypt`.
- Direct file access to PDFs is blocked; they are streamed via API with authentication checks.
