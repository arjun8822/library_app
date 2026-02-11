'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function HomePage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // If logged in, send them straight to the Borrowings dashboard
      router.push('/borrowings');
    }
  }, [router]);

  return (
    <div className="container" style={{ textAlign: 'center', paddingTop: '100px' }}>
      <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>MyLibrary</h1>
      <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', marginBottom: '3rem', maxWidth: '600px', marginInline: 'auto' }}>
        A professional management system for modern libraries. Track your collection and monitor borrowings with ease.
      </p>
      <Link href="/login">
        <button style={{ padding: '15px 40px', fontSize: '1.1rem' }}>Enter the Library</button>
      </Link>
    </div>
  );
}
