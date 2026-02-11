'use client';

import { createContext, useContext, useState, useEffect } from 'react';

const AlertContext = createContext();

export function AlertProvider({ children }) {
    const [alert, setAlert] = useState(null);

    useEffect(() => {
        // Check for "sticky" alerts from previous pages
        const sticky = localStorage.getItem('library_alert');
        if (sticky) {
            setAlert(JSON.parse(sticky));
            localStorage.removeItem('library_alert');
        }
    }, []);

    useEffect(() => {
        if (alert) {
            const timer = setTimeout(() => setAlert(null), 5000);
            return () => clearTimeout(timer);
        }
    }, [alert]);

    const showAlert = (message, type = 'success') => {
        setAlert({ message, type });
    };

    const showAlertPersistent = (message, type = 'success') => {
        localStorage.setItem('library_alert', JSON.stringify({ message, type }));
    };

    return (
        <AlertContext.Provider value={{ showAlert, showAlertPersistent }}>
            {alert && (
                <div style={{
                    position: 'fixed',
                    top: '80px',
                    right: '25px',
                    zIndex: 9999,
                    minWidth: '300px'
                }}>
                    <div className={`alert alert-${alert.type}`}>
                        {alert.type === 'success' ? '✓ ' : '✕ '}
                        {alert.message}
                    </div>
                </div>
            )}
            {children}
        </AlertContext.Provider>
    );
}

export const useAlert = () => useContext(AlertContext);
