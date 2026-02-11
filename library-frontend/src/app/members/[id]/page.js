'use client';

import { useEffect, useState, use } from 'react';
import api from '@/lib/api';
import Link from 'next/link';

export default function MemberDetailPage({ params: paramsPromise }) {
    const params = use(paramsPromise);
    const memberId = params.id;
    const [member, setMember] = useState(null);
    const [borrowings, setBorrowings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // Fetch member details
                const memberRes = await api.get(`/library/members/${memberId}/`);
                setMember(memberRes.data);

                // Fetch borrowings for this member
                const borrowingsRes = await api.get(`/library/borrowings/?member=${memberId}`);
                setBorrowings(borrowingsRes.data);
            } catch (err) {
                console.error('Failed to fetch member details or history:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [memberId]);

    if (loading) return <div className="container">Loading member record...</div>;
    if (!member) return <div className="container">Member not found.</div>;

    const activeBorrowings = borrowings.filter(b => !b.returned_at);
    const pastBorrowings = borrowings.filter(b => b.returned_at);

    return (
        <div className="container">
            <Link href="/members" style={{ textDecoration: 'none', color: 'var(--primary)', fontSize: '14px', fontWeight: '600' }}>
                &larr; Back to Members
            </Link>

            <div style={{ marginTop: '20px', marginBottom: '40px' }}>
                <h1 style={{ marginBottom: '8px' }}>{member.username}</h1>
                <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                    Member ID: <code>{member.membership_id}</code> • Joined on {new Date(member.joined_at).toLocaleDateString()}
                </p>
            </div>

            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Active Borrowings</h2>
            <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '40px' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
                        <tr>
                            <th style={{ padding: '15px' }}>Book</th>
                            <th style={{ padding: '15px' }}>Borrowed At</th>
                            <th style={{ padding: '15px' }}>Due Date</th>
                            <th style={{ padding: '15px' }}>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {activeBorrowings.map((b) => (
                            <tr key={b.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '15px' }}>
                                    <div style={{ fontWeight: '600' }}>{b.book_details.title}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{b.book_details.author}</div>
                                </td>
                                <td style={{ padding: '15px', fontSize: '14px' }}>{new Date(b.borrowed_at).toLocaleDateString()}</td>
                                <td style={{ padding: '15px', fontSize: '14px' }}>{new Date(b.due_date).toLocaleDateString()}</td>
                                <td style={{ padding: '15px' }}>
                                    <span style={{
                                        padding: '4px 10px',
                                        borderRadius: '20px',
                                        fontSize: '12px',
                                        fontWeight: '700',
                                        background: b.status === 'Overdue' ? '#fee2e2' : '#dbeafe',
                                        color: b.status === 'Overdue' ? '#991b1b' : '#1e40af'
                                    }}>
                                        {b.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {activeBorrowings.length === 0 && (
                    <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No active borrowings.
                    </div>
                )}
            </div>

            <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Borrowing History</h2>
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
                        <tr>
                            <th style={{ padding: '15px' }}>Book</th>
                            <th style={{ padding: '15px' }}>Borrowed At</th>
                            <th style={{ padding: '15px' }}>Returned At</th>
                        </tr>
                    </thead>
                    <tbody>
                        {pastBorrowings.map((b) => (
                            <tr key={b.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '15px' }}>
                                    <div style={{ fontWeight: '600' }}>{b.book_details.title}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{b.book_details.author}</div>
                                </td>
                                <td style={{ padding: '15px', fontSize: '14px' }}>{new Date(b.borrowed_at).toLocaleDateString()}</td>
                                <td style={{ padding: '15px', fontSize: '14px', color: '#166534' }}>
                                    {new Date(b.returned_at).toLocaleDateString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {pastBorrowings.length === 0 && (
                    <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No historical records.
                    </div>
                )}
            </div>
        </div>
    );
}
