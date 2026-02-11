'use client';

import { useEffect, useState, Suspense } from 'react';

import { useRouter, useSearchParams } from 'next/navigation';
import api from '@/lib/api';
import Link from 'next/link';
import { useAlert } from '@/context/AlertContext';

function BorrowBookContent() {
    const searchParams = useSearchParams();
    const bookId = searchParams.get('book_id');

    const [book, setBook] = useState(null);
    const [members, setMembers] = useState([]);
    const [memberId, setMemberId] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const router = useRouter();
    const { showAlertPersistent } = useAlert();

    useEffect(() => {
        const fetchData = async () => {
            try {
                if (bookId) {
                    const bookRes = await api.get(`/library/books/${bookId}/`);
                    setBook(bookRes.data);
                }
                const membersRes = await api.get('/library/members/');
                setMembers(membersRes.data);
            } catch (err) {
                setError('Failed to load required data.');
            } finally {
                setLoading(false);
            }
        };
        fetchData();

        // Default due date to 14 days from now
        const defaultDate = new Date();
        defaultDate.setDate(defaultDate.getDate() + 14);
        setDueDate(defaultDate.toISOString().split('T')[0]);
    }, [bookId]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!bookId) return setError('No book selected.');

        setSubmitting(true);
        setError('');

        try {
            await api.post('/library/borrowings/borrow/', {
                book_id: parseInt(bookId),
                member_id: parseInt(memberId),
                due_date: dueDate,
            });
            showAlertPersistent(`Successfully borrowed "${book?.title}".`);
            router.push('/borrowings');
        } catch (err) {
            setError(err.response?.data?.error?.message || 'Failed to borrow book.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="container">Preparing borrowing form...</div>;

    return (
        <div className="container">
            <div style={{ marginBottom: '2rem' }}>
                <Link href="/books" style={{ textDecoration: 'none', color: 'var(--primary)', fontSize: '14px', fontWeight: '600' }}>
                    &larr; Back to Books
                </Link>
            </div>

            <div className="card" style={{ maxWidth: '600px', marginInline: 'auto' }}>
                <div style={{ marginBottom: '2rem' }}>
                    <h1>New Book Borrowing</h1>
                    {book && (
                        <div style={{ padding: '15px', background: '#f1f5f9', borderRadius: '8px', borderLeft: '4px solid var(--primary)' }}>
                            <div style={{ fontWeight: '700', fontSize: '1.1rem' }}>{book.title}</div>
                            <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>by {book.author}</div>
                        </div>
                    )}
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Select Member</label>
                        <select
                            value={memberId}
                            onChange={(e) => setMemberId(e.target.value)}
                            required
                        >
                            <option value="">-- Choose a member --</option>
                            {members.map(m => (
                                <option key={m.id} value={m.id}>
                                    {m.username} ({m.membership_id})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group" style={{ marginBottom: '2rem' }}>
                        <label>Due Date</label>
                        <input
                            type="date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                            required
                            min={new Date().toISOString().split('T')[0]}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '12px' }}>
                        <button type="submit" className="btn-primary" disabled={submitting || !bookId} style={{ flex: 2 }}>
                            {submitting ? 'Processing...' : 'Confirm Borrowing'}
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

export default function BorrowBookPage() {
    return (
        <Suspense fallback={<div className="container">Loading search parameters...</div>}>
            <BorrowBookContent />
        </Suspense>
    );
}
