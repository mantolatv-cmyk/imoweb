// =============================================================================
// ImoWeb — Login Form Component
// Formulário de login do corretor no popup da extensão.
// =============================================================================

import React, { useState } from 'react';
import { apiClient } from '../shared/api';
import type { User } from '../shared/types';

interface LoginFormProps {
  onLoginSuccess: (user: User, token: string) => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await apiClient.login(email, password);
      if (response.success && response.data) {
        onLoginSuccess(response.data.user, response.data.token);
      } else {
        setError(response.error || 'Credenciais inválidas.');
      }
    } catch {
      setError('Erro de conexão. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px 14px',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    fontFamily: "'Inter', system-ui, sans-serif",
    backgroundColor: '#fff',
    outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    boxSizing: 'border-box',
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <div style={{ textAlign: 'center', marginBottom: '8px' }}>
        <h2 style={{
          margin: 0,
          fontSize: '18px',
          fontWeight: 700,
          color: '#0f172a',
        }}>
          Entrar na sua conta
        </h2>
        <p style={{
          margin: '4px 0 0',
          fontSize: '13px',
          color: '#64748b',
        }}>
          Acesse o CRM com suas credenciais
        </p>
      </div>

      {error && (
        <div style={{
          padding: '10px 14px',
          backgroundColor: '#fef2f2',
          border: '1px solid #fecaca',
          borderRadius: '10px',
          fontSize: '12px',
          color: '#dc2626',
          textAlign: 'center',
        }}>
          ⚠️ {error}
        </div>
      )}

      <div>
        <label style={{
          display: 'block',
          fontSize: '12px',
          fontWeight: 600,
          color: '#374151',
          marginBottom: '6px',
        }}>
          E-mail
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="corretor@imobiliaria.com"
          required
          style={inputStyle}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = '#0c8de9';
            e.currentTarget.style.boxShadow = '0 0 0 3px rgba(12, 141, 233, 0.1)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = '#e2e8f0';
            e.currentTarget.style.boxShadow = 'none';
          }}
        />
      </div>

      <div>
        <label style={{
          display: 'block',
          fontSize: '12px',
          fontWeight: 600,
          color: '#374151',
          marginBottom: '6px',
        }}>
          Senha
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          required
          style={inputStyle}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = '#0c8de9';
            e.currentTarget.style.boxShadow = '0 0 0 3px rgba(12, 141, 233, 0.1)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = '#e2e8f0';
            e.currentTarget.style.boxShadow = 'none';
          }}
        />
      </div>

      <button
        type="submit"
        disabled={isLoading}
        style={{
          width: '100%',
          padding: '12px',
          border: 'none',
          borderRadius: '10px',
          backgroundColor: isLoading ? '#93c5fd' : '#0c8de9',
          color: '#fff',
          fontSize: '14px',
          fontWeight: 600,
          fontFamily: "'Inter', system-ui, sans-serif",
          cursor: isLoading ? 'wait' : 'pointer',
          transition: 'background-color 0.2s',
          marginTop: '4px',
        }}
      >
        {isLoading ? '⏳ Entrando...' : 'Entrar'}
      </button>

      <p style={{
        textAlign: 'center',
        fontSize: '12px',
        color: '#94a3b8',
        margin: '4px 0 0',
      }}>
        Não tem conta?{' '}
        <a
          href="https://app.imoweb.com.br/register"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            color: '#0c8de9',
            textDecoration: 'none',
            fontWeight: 600,
          }}
        >
          Cadastre-se
        </a>
      </p>
    </form>
  );
};
