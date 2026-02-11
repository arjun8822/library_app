'use client';

import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import Link from 'next/link';
import { useAlert } from '@/context/AlertContext';

export default function EditBookPage({ params: paramsPromise }) {
    const params = use(paramsPromise);
    const bookId = params.id;

    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    const [isbn, setIsbn] = useState('');
    const [publishedDate, setPublishedDate] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const router = useRouter();
    const { showAlertPersistent } = useAlert();

    useEffect(() => {
        const fetchBook = async () => {
            try {
                const response = await api.get(`/library/books/${bookId}/`);
                const book = response.data;
                setTitle(book.title);
                setAuthor(book.author);
                setIsbn(book.isbn);
                setPublishedDate(book.published_date || '');
            } catch (err) {
                setError('Failed to load book data.');
            } finally {
                setLoading(false);
            }
        };
        fetchBook();
    }, [bookId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            await api.put(`/library/books/${bookId}//`, {
                title,
                author,
                isbn,
                published_date: publishedDate || null,
            });
            showAlertPersistent(`Successfully updated "${title}".`);
            router.push('/books');
        } catch (err) {
            setError(err.response?.data?.error?.message || 'Failed to update book.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this book? This action cannot be undone.')) return;

        try {
            await api.delete(`/library/books/${bookId}//`);
            showAlertPersistent(`"${title}" has been removed from the library.`, 'error');
            router.push('/books');
        } catch (err) {
            setError('Failed to delete book. It might be currently borrowed.');
        }
    };

    if (loading) return <div className="container">Loading book details...</div>;

    return (
        <div className="container">
            <div style={{ marginBottom: '2rem' }}>
                <Link href="/books" style={{ textDecoration: 'none', color: 'var(--primary)', fontSize: '14px', fontWeight: '600' }}>
                    &larr; Back to Library
                </Link>
            </div>

            <div className="card" style={{ maxWidth: '650px', marginInline: 'auto' }}>
                <div style={{ marginBottom: '2.5rem' }}>
                    <h1>Edit Book</h1>
                    <p style={{ color: 'var(--text-muted)', margin: 0 }}>Update the existing details for this title.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Book Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Author Name</label>
                        <input
                            type="text"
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
                        <button type="submit" className="btn-primary" disabled={saving} style={{ flex: 2 }}>
                            {saving ? 'Saving changes...' : 'Save Changes'}
                        </button>
                        <Link href="/books" style={{ flex: 1 }}>
                            <button type="button" className="btn-secondary" style={{ width: '100%' }}>Cancel</button>
                        </Link>
                    </div>
                </form>

                <div style={{ marginTop: '3rem', paddingTop: '2rem', borderTop: '1px solid #fee2e2' }}>
                    <button
                        onClick={handleDelete}
                        className="btn-danger"
                        style={{ width: '100%', fontSize: '0.875rem' }}
                    >
                        Remove from Library
                    </button>
                </div>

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
