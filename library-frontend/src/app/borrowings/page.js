'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { useAlert } from '@/context/AlertContext';

export default function BorrowingsPage() {
    const [borrowings, setBorrowings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [returningId, setReturningId] = useState(null);
    const [error, setError] = useState('');
    const { showAlert } = useAlert();

    useEffect(() => {
        fetchBorrowings();
    }, []);

    const fetchBorrowings = async () => {
        try {
            const response = await api.get('/library/borrowings/');

            // Sort: All non-returned (Active/Overdue) on top
            const sortedData = [...response.data].sort((a, b) => {
                const isNotReturnedA = a.status !== 'Returned';
                const isNotReturnedB = b.status !== 'Returned';

                if (isNotReturnedA !== isNotReturnedB) {
                    return isNotReturnedA ? -1 : 1; // Non-returned comes first
                }

                // Within groups, sort by due date ascending
                return new Date(a.due_date) - new Date(b.due_date);
            });

            setBorrowings(sortedData);
        } catch (err) {
            console.error('Failed to fetch borrowings:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleReturn = async (borrowingId) => {
        setReturningId(borrowingId);
        setError('');
        try {
            await api.post('/library/borrowings/return/', { borrowing_id: borrowingId });
            showAlert('Book has been successfully returned.');
            await fetchBorrowings();
        } catch (err) {
            setError(err.response?.data?.error?.message || 'Failed to return book.');
        } finally {
            setReturningId(null);
        }
    };

    if (loading) return <div className="container">Loading dashboard...</div>;

    return (
        <div className="container">
            <h1>Borrowing Dashboard</h1>
            <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
                Track all records. Active and Overdue borrowings are prioritized at the top.
            </p>

            {error && (
                <div className="card" style={{ backgroundColor: '#fff1f2', color: '#991b1b', border: '1px solid #fecaca', padding: '15px', marginBottom: '20px' }}>
                    {error}
                </div>
            )}

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr>
                            <th style={{ padding: '15px' }}>Book</th>
                            <th style={{ padding: '15px' }}>Member</th>
                            <th style={{ padding: '15px' }}>Due Date</th>
                            <th style={{ padding: '15px' }}>Status</th>
                            <th style={{ padding: '15px' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {borrowings.map((b) => (
                            <tr key={b.id} style={{
                                borderBottom: '1px solid #f1f5f9',
                                backgroundColor: b.status === 'Overdue' ? '#fffafb' : 'transparent'
                            }}>
                                <td style={{ padding: '15px' }}>
                                    <div style={{ fontWeight: '600' }}>{b.book_details.title}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{b.book_details.author}</div>
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <div style={{ fontWeight: '500' }}>{b.member_details.username}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>ID: {b.member_details.membership_id}</div>
                                </td>
                                <td style={{ padding: '15px', fontSize: '14px' }}>
                                    <span style={{ color: b.status === 'Overdue' ? 'var(--danger)' : 'inherit', fontWeight: b.status === 'Overdue' ? '700' : '400' }}>
                                        {new Date(b.due_date).toLocaleDateString()}
                                    </span>
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <span className="badge" style={{
                                        background: b.status === 'Returned' ? '#dcfce7' : (b.status === 'Overdue' ? '#fee2e2' : '#dbeafe'),
                                        color: b.status === 'Returned' ? '#166534' : (b.status === 'Overdue' ? '#991b1b' : '#1e40af')
                                    }}>
                                        {b.status}
                                    </span>
                                </td>
                                <td style={{ padding: '15px' }}>
                                    {b.status !== 'Returned' && (
                                        <button
                                            className="btn-primary"
                                            style={{ padding: '6px 12px', fontSize: '11px', background: '#10b981', minWidth: '120px' }}
                                            disabled={returningId === b.id}
                                            onClick={() => handleReturn(b.id)}
                                        >
                                            {returningId === b.id ? 'Updating...' : 'Mark as Returned'}
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {borrowings.length === 0 && (
                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No borrowing records found.
                    </div>
                )}
            </div>
        </div>
    );
}
