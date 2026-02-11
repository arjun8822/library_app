'use client';

import { useEffect, useState, useCallback } from 'react';
import api from '@/lib/api';
import Link from 'next/link';
import BookStatusBadge from '@/components/BookStatusBadge';

export default function BooksPage() {
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [availability, setAvailability] = useState({}); // { bookId: boolean }

    const fetchBooks = useCallback(async () => {
        try {
            const response = await api.get('/library/books/');
            setBooks(response.data);
        } catch (err) {
            console.error('Failed to fetch books:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchBooks();
    }, [fetchBooks]);

    const handleStatusLoad = (bookId, isAvailable) => {
        setAvailability(prev => ({ ...prev, [bookId]: isAvailable }));
    };

    if (loading) return <div className="container">Loading library collection...</div>;

    return (
        <div className="container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1>Library Collection</h1>
                    <p style={{ color: 'var(--text-muted)', margin: 0 }}>Browse and manage the books in your catalog.</p>
                </div>
                <Link href="/books/new">
                    <button style={{ backgroundColor: 'var(--success)', padding: '12px 24px' }}>+ Add New Book</button>
                </Link>
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr>
                            <th style={{ padding: '15px' }}>Title & Author</th>
                            <th style={{ padding: '15px' }}>ISBN</th>
                            <th style={{ padding: '15px' }}>Status</th>
                            <th style={{ padding: '15px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {books.map((book) => (
                            <tr key={book.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '15px' }}>
                                    <div style={{ fontWeight: '600' }}>{book.title}</div>
                                    <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{book.author}</div>
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <code style={{ fontSize: '13px' }}>{book.isbn}</code>
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <BookStatusBadge
                                        bookId={book.id}
                                        onStatusLoad={(status) => handleStatusLoad(book.id, status)}
                                    />
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        {availability[book.id] && (
                                            <Link href={`/borrowings/new?book_id=${book.id}`}>
                                                <button className="btn-primary" style={{ padding: '6px 14px', fontSize: '13px' }}>
                                                    Borrow
                                                </button>
                                            </Link>
                                        )}
                                        <Link href={`/books/${book.id}/edit`}>
                                            <button className="btn-secondary" style={{ padding: '6px 14px', fontSize: '13px' }}>
                                                Edit
                                            </button>
                                        </Link>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {books.length === 0 && (
                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No books found in the collection.
                    </div>
                )}
            </div>
        </div>
    );
}
