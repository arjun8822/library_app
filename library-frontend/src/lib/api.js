import axios from 'axios';

/**
 * @typedef {Object} Book
 * @property {number} id
 * @property {string} title
 * @property {string} author
 * @property {string} isbn
 * @property {string} [published_date] - Format: YYYY-MM-DD
 */

/**
 * @typedef {Object} Member
 * @property {number} id
 * @property {string} username
 * @property {string} membership_id
 * @property {string} joined_at - ISO DateTime
 */

/**
 * @typedef {Object} Borrowing
 * @property {number} id
 * @property {number} book - Book ID
 * @property {Book} book_details - Nested book object
 * @property {number} member - Member ID
 * @property {Member} member_details - Nested member object
 * @property {string} borrowed_at - ISO DateTime
 * @property {string} due_date - ISO DateTime
 * @property {string|null} returned_at - ISO DateTime or null
 * @property {'Active'|'Borrowed'|'Overdue'|'Returned'} status
 */

// Create an instance of axios with our base URL
const api = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL,
});

// Auth Interceptor: Adds Token to every request if available
api.interceptors.request.use((config) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

    if (token) {
        config.headers.Authorization = `Token ${token}`;
    }
    return config;
});

export default api;
