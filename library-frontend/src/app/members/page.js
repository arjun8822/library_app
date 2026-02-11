'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';
import Link from 'next/link';

export default function MembersPage() {
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMembers();
    }, []);

    const fetchMembers = async () => {
        try {
            const response = await api.get('/library/members/');
            setMembers(response.data);
        } catch (err) {
            console.error('Failed to fetch members:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="container">Loading members...</div>;

    return (
        <div className="container">
            <h1 style={{ marginBottom: '2rem' }}>Library Members</h1>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead style={{ background: '#f8fafc', borderBottom: '1px solid var(--border)' }}>
                        <tr>
                            <th style={{ padding: '15px' }}>Member ID</th>
                            <th style={{ padding: '15px' }}>Username</th>
                            <th style={{ padding: '15px' }}>Joined Date</th>
                            <th style={{ padding: '15px' }}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {members.map((member) => (
                            <tr key={member.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                <td style={{ padding: '15px' }}>
                                    <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px' }}>{member.membership_id}</code>
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <div style={{ fontWeight: '600' }}>{member.username}</div>
                                    <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{member.email}</div>
                                </td>
                                <td style={{ padding: '15px', color: 'var(--text-muted)', fontSize: '14px' }}>
                                    {new Date(member.joined_at).toLocaleDateString()}
                                </td>
                                <td style={{ padding: '15px' }}>
                                    <Link href={`/members/${member.id}`}>
                                        <button className="secondary" style={{ padding: '6px 12px', fontSize: '13px' }}>View History</button>
                                    </Link>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {members.length === 0 && (
                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        No members found.
                    </div>
                )}
            </div>
        </div>
    );
}
