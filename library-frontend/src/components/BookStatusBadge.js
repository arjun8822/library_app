'use client';

import { useEffect, useState } from 'react';
import api from '@/lib/api';

/**
 * A reusable component to show the live availability of a book.
 * @param {number} bookId - The ID of the book to check.
 * @param {function} onStatusLoad - Optional callback to notify parent of status.
 */
export default function BookStatusBadge({ bookId, onStatusLoad }) {
    const [isAvailable, setIsAvailable] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkStatus = async () => {
            try {
                const response = await api.get(`/library/borrowings/?book=${bookId}&is_active=true`);
                const available = response.data.length === 0;
                setIsAvailable(available);
                if (onStatusLoad) onStatusLoad(available);
            } catch (err) {
                console.error('Status check failed:', err);
            } finally {
                setLoading(false);
            }
        };
        checkStatus();
    }, [bookId, onStatusLoad]);

    if (loading) return <span style={{ color: '#94a3b8', fontSize: '11px' }}>Checking...</span>;

    return (
        <span className="badge" style={{
            background: isAvailable ? '#dcfce7' : '#fee2e2',
            color: isAvailable ? '#166534' : '#991b1b',
        }}>
            {isAvailable ? 'Available' : 'Borrowed'}
        </span>
    );
}
