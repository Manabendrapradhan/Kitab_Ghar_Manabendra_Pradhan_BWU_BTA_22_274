document.addEventListener('DOMContentLoaded', () => {
    if (!token) {
        window.location.href = 'index.html';
        return;
    }
    // Simple frontend role check, implementation also secured by backend
    if (currentUser && currentUser.role !== 'admin') {
        alert('Access Denied');
        window.location.href = 'index.html';
        return;
    }

    loadPendingBooks();
});

async function loadPendingBooks() {
    try {
        const res = await apiFetch('/admin/pending');
        if (!res.ok) throw new Error('Failed to load');
        const pending = await res.json();

        const tbody = document.getElementById('pending-table-body');
        tbody.innerHTML = '';

        if (pending.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center">No pending uploads</td></tr>';
            return;
        }

        pending.forEach(book => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${book.title}</td>
                <td>${book.author}</td>
                <td>${book.uploaderName}</td>
                <td>${new Date(book.uploadedAt).toLocaleDateString()}</td>
                <td><span class="status-badge status-pending">${book.status}</span></td>
                <td>
                    <button class="btn btn-primary" onclick="approveBook('${book.id}')">Approve</button>
                    <button class="btn btn-secondary" style="background-color:#ffebee; color:#c62828" onclick="rejectBook('${book.id}')">Reject</button>
                    <button class="btn" style="background-color:#444; color:#fff" onclick="deleteBook('${book.id}')">Delete</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        console.error(err);
    }
}

async function approveBook(id) {
    if (!confirm('Approve this book?')) return;
    try {
        const res = await apiFetch(`/admin/approve/${id}`, { method: 'POST' });
        if (res.ok) loadPendingBooks();
    } catch (e) { console.error(e); }
}

async function rejectBook(id) {
    if (!confirm('Reject this book?')) return;
    try {
        const res = await apiFetch(`/admin/reject/${id}`, { method: 'POST' });
        if (res.ok) loadPendingBooks();
    } catch (e) { console.error(e); }
}

async function deleteBook(id) {
    if (!confirm('Permanently delete this upload?')) return;
    try {
        const res = await apiFetch(`/admin/delete/${id}`, { method: 'DELETE' });
        if (res.ok) loadPendingBooks();
    } catch (e) { console.error(e); }
}
