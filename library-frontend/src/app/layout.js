'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import './globals.css';
import { AlertProvider } from '@/context/AlertContext';

export default function RootLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Sync login state
  useEffect(() => {
    const checkAuth = () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
      setIsLoggedIn(!!token);
    };

    checkAuth();
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    router.push('/login');
  };

  const getLinkStyle = (path) => {
    const isActive = pathname.startsWith(path);
    return {
      textDecoration: 'none',
      padding: '8px 16px',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: '600',
      transition: 'all 0.2s',
      backgroundColor: isActive ? 'rgba(255,255,255,0.1)' : 'transparent',
      color: isActive ? '#ffffff' : '#94a3b8',
    };
  };

  return (
    <html lang="en">
      <head>
        <title>MyLibrary Dashboard</title>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <AlertProvider>
          {isLoggedIn && pathname !== '/login' && (
            <nav style={{
              background: '#0f172a',
              padding: '0 20px',
              position: 'sticky',
              top: 0,
              zIndex: 10,
              boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
            }}>
              <div className="container" style={{
                padding: '12px 0',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <strong style={{
                    fontSize: '1.25rem',
                    color: '#3b82f6',
                    marginRight: '30px',
                    letterSpacing: '-0.02em'
                  }}>MyLibrary</strong>

                  <Link href="/borrowings" style={getLinkStyle('/borrowings')}>
                    Borrowings
                  </Link>

                  <Link href="/books" style={getLinkStyle('/books')}>
                    Books
                  </Link>

                  <Link href="/members" style={getLinkStyle('/members')}>
                    Members
                  </Link>
                </div>

                <button
                  onClick={handleLogout}
                  style={{
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    color: '#f8fafc',
                    padding: '6px 14px',
                    fontSize: '13px'
                  }}
                >
                  Logout
                </button>
              </div>
            </nav>
          )}
          <main>{children}</main>
        </AlertProvider>
      </body>
    </html>
  );
}
