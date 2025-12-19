// Base URL
const API_URL = '/api';

// State
let token = localStorage.getItem('token');
let currentUser = JSON.parse(localStorage.getItem('user'));

// DOM Elements
const body = document.body;
const themeToggle = document.getElementById('theme-toggle');

// Theme Management
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
    body.classList.add('dark-mode');
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        body.classList.toggle('dark-mode');
        localStorage.setItem('theme', body.classList.contains('dark-mode') ? 'dark' : 'light');
    });
}

// Navigation Update
function updateNav() {
    const navLinks = document.getElementById('nav-links');
    if (!navLinks) return;

    if (token) {
        // Logged In
        navLinks.innerHTML = `
            <a href="index.html">Home</a>
            <a href="upload.html">Upload Book</a>
            <a href="subscription.html">Subscription</a>
            ${currentUser && currentUser.role === 'admin' ? '<a href="admin.html">Admin</a>' : ''}
            <a href="#" id="logout-btn">Logout</a>
        `;
        document.getElementById('logout-btn').addEventListener('click', logout);
    } else {
        // Logged Out
        navLinks.innerHTML = `
            <a href="index.html">Home</a>
            <a href="login.html" class="btn btn-primary" style="padding:0.5rem 1.5rem; color:white;">Login / Join</a>
        `;
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

async function apiFetch(endpoint, options = {}) {
    if (token) {
        options.headers = { ...options.headers, 'Authorization': `Bearer ${token}` };
    }
    const res = await fetch(`${API_URL}${endpoint}`, options);
    // 403 handling etc
    return res;
}

// Auth Helper
function checkAuth() {
    if (!token) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    updateNav();
});
