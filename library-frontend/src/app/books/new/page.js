'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Link from 'next/link';
import { useAlert } from '@/context/AlertContext';

export default function NewBookPage() {
    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    const [isbn, setIsbn] = useState('');
    const [publishedDate, setPublishedDate] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const { showAlertPersistent } = useAlert();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            await api.post('/library/books/', {
                title,
                author,
                isbn,
                published_date: publishedDate || null,
            });
            showAlertPersistent(`"${title}" has been successfully added to the collection.`);
            router.push('/books');
        } catch (err) {
            setError(err.response?.data?.error?.message || 'Failed to create book. Check if ISBN is unique.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <div style={{ marginBottom: '2rem' }}>
                <Link href="/books" style={{ textDecoration: 'none', color: 'var(--primary)', fontSize: '14px', fontWeight: '600' }}>
                    &larr; Back to Library
                </Link>
            </div>

            <div className="card" style={{ maxWidth: '650px', marginInline: 'auto' }}>
                <div style={{ marginBottom: '2.5rem' }}>
                    <h1>Add New Book</h1>
                    <p style={{ color: 'var(--text-muted)', margin: 0 }}>Register a new title into the library's collection.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Book Title</label>
                        <input
                            type="text"
                            placeholder="e.g. The Great Gatsby"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Author Name</label>
                        <input
                            type="text"
                            placeholder="e.g. F. Scott Fitzgerald"
                            value={author}
                            onChange={(e) => setAuthor(e.target.value)}
                            required
                        />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '2rem' }}>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label>ISBN</label>
                            <input
                                type="text"
                                placeholder="13-digit code"
                                value={isbn}
                                onChange={(e) => setIsbn(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0 }}>
                            <label>Published Date</label>
                            <input
                                type="date"
                                value={publishedDate}
                                onChange={(e) => setPublishedDate(e.target.value)}
                            />
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', borderTop: '1px solid var(--border)', paddingTop: '2rem', marginTop: '1rem' }}>
                        <button type="submit" className="btn-primary" disabled={loading} style={{ flex: 2 }}>
                            {loading ? 'Registering...' : 'Register Book'}
                        </button>
                        <Link href="/books" style={{ flex: 1 }}>
                            <button type="button" className="btn-secondary" style={{ width: '100%' }}>Cancel</button>
                        </Link>
                    </div>
                </form>

                {error && (
                    <div style={{
                        backgroundColor: '#fff1f2',
                        color: '#991b1b',
                        padding: '12px',
                        borderRadius: '8px',
                        marginTop: '1.5rem',
                        fontSize: '14px',
                        textAlign: 'center',
                        border: '1px solid #fecaca'
                    }}>
                        {error}
                    </div>
                )}
            </div>
        </div>
    );
}
