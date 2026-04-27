import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { getMe } from '../api/api';

function ProtectedRoute({ children, onLogout }) {
  const [status, setStatus] = useState('checking'); // 'checking' | 'valid' | 'invalid'

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      onLogout();
      setStatus('invalid');
      return;
    }

    getMe()
      .then(() => setStatus('valid'))
      .catch(() => {
        onLogout(); // clears localStorage + App token state to break the redirect loop
        setStatus('invalid');
      });
  }, [onLogout]);

  if (status === 'checking') {
    return <p style={{ padding: '2rem' }}>Verifying session...</p>;
  }

  if (status === 'invalid') {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;
