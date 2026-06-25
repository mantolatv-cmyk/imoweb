// =============================================================================
// ImoWeb — Popup App (React Root)
// Interface do popup da extensão: login, status da licença, link para painel.
// =============================================================================

import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { LoginForm } from './LoginForm';
import { StatusPanel } from './StatusPanel';
import { storageManager } from '../shared/storage';
import type { User } from '../shared/types';

const Popup: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    setIsLoading(true);
    const token = await storageManager.getToken();
    const currentUser = await storageManager.getUser();
    setIsAuthenticated(token !== null);
    setUser(currentUser);
    setIsLoading(false);
  };

  const handleLoginSuccess = async (userData: User, token: string) => {
    await storageManager.setToken(token);
    await storageManager.setUser(userData);
    setIsAuthenticated(true);
    setUser(userData);
  };

  const handleLogout = async () => {
    await storageManager.logout();
    setIsAuthenticated(false);
    setUser(null);
  };

  if (isLoading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '480px',
        backgroundColor: '#f8fafc',
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '3px solid #e2e8f0',
          borderTopColor: '#0c8de9',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '480px',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: '#f8fafc',
    }}>
      {/* ─── Header ──────────────────────────────────────────────────── */}
      <div style={{
        padding: '20px 24px',
        background: 'linear-gradient(135deg, #0c8de9 0%, #064b85 100%)',
        color: '#fff',
        textAlign: 'center',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px',
          marginBottom: '4px',
        }}>
          <span style={{ fontSize: '24px' }}>🏠</span>
          <h1 style={{
            margin: 0,
            fontSize: '22px',
            fontWeight: 700,
            letterSpacing: '-0.02em',
          }}>
            ImoWeb
          </h1>
        </div>
        <p style={{
          margin: 0,
          fontSize: '12px',
          opacity: 0.85,
          fontWeight: 400,
        }}>
          CRM Imobiliário para WhatsApp
        </p>
      </div>

      {/* ─── Content ─────────────────────────────────────────────────── */}
      <div style={{ flex: 1, padding: '20px 24px' }}>
        {isAuthenticated && user ? (
          <StatusPanel user={user} onLogout={handleLogout} />
        ) : (
          <LoginForm onLoginSuccess={handleLoginSuccess} />
        )}
      </div>

      {/* ─── Footer ──────────────────────────────────────────────────── */}
      <div style={{
        padding: '12px 24px',
        borderTop: '1px solid #e2e8f0',
        textAlign: 'center',
        fontSize: '11px',
        color: '#94a3b8',
      }}>
        ImoWeb v1.0.0 — © {new Date().getFullYear()}
      </div>
    </div>
  );
};

// ─── Mount ────────────────────────────────────────────────────────────────

const root = ReactDOM.createRoot(document.getElementById('popup-root')!);
root.render(
  <React.StrictMode>
    <Popup />
  </React.StrictMode>,
);
