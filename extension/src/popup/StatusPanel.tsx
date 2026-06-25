// =============================================================================
// ImoWeb — Status Panel Component
// Exibe o status da licença, informações do corretor e link para o painel web.
// =============================================================================

import React from 'react';
import { SubscriptionStatus, type User } from '../shared/types';

interface StatusPanelProps {
  user: User;
  onLogout: () => void;
}

const STATUS_CONFIG: Record<SubscriptionStatus, { label: string; color: string; bgColor: string }> = {
  [SubscriptionStatus.ACTIVE]: { label: 'Ativa', color: '#059669', bgColor: '#ecfdf5' },
  [SubscriptionStatus.TRIALING]: { label: 'Período de Teste', color: '#2563eb', bgColor: '#eff6ff' },
  [SubscriptionStatus.PAST_DUE]: { label: 'Pagamento Pendente', color: '#f59e0b', bgColor: '#fffbeb' },
  [SubscriptionStatus.CANCELLED]: { label: 'Cancelada', color: '#ef4444', bgColor: '#fef2f2' },
  [SubscriptionStatus.INACTIVE]: { label: 'Inativa', color: '#6b7280', bgColor: '#f3f4f6' },
};

export const StatusPanel: React.FC<StatusPanelProps> = ({ user, onLogout }) => {
  const statusConfig = STATUS_CONFIG[user.subscriptionStatus] || STATUS_CONFIG[SubscriptionStatus.INACTIVE];
  const roleLabel = user.role === 'ADMIN_IMOBILIARIA' ? 'Admin Imobiliária' : 'Corretor';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* ─── User Info ──────────────────────────────────────────────── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '16px',
        backgroundColor: '#fff',
        borderRadius: '12px',
        border: '1px solid #f1f5f9',
      }}>
        <div style={{
          width: '44px',
          height: '44px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #0c8de9, #064b85)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: '18px',
          fontWeight: 700,
          flexShrink: 0,
        }}>
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{
            margin: 0,
            fontSize: '15px',
            fontWeight: 600,
            color: '#0f172a',
          }}>
            {user.name}
          </h3>
          <p style={{
            margin: '2px 0 0',
            fontSize: '12px',
            color: '#64748b',
          }}>
            {roleLabel} • {user.email}
          </p>
        </div>
      </div>

      {/* ─── License Status ─────────────────────────────────────────── */}
      <div style={{
        padding: '14px 16px',
        backgroundColor: statusConfig.bgColor,
        border: `1px solid ${statusConfig.color}20`,
        borderRadius: '12px',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <span style={{
            fontSize: '12px',
            fontWeight: 600,
            color: '#64748b',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}>
            Status da Licença
          </span>
          <span style={{
            fontSize: '12px',
            fontWeight: 700,
            color: statusConfig.color,
            padding: '3px 10px',
            backgroundColor: '#fff',
            borderRadius: '8px',
            border: `1px solid ${statusConfig.color}30`,
          }}>
            {statusConfig.label}
          </span>
        </div>
      </div>

      {/* ─── Quick Links ────────────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <a
          href="https://app.imoweb.com.br/dashboard"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 16px',
            backgroundColor: '#fff',
            borderRadius: '10px',
            border: '1px solid #f1f5f9',
            textDecoration: 'none',
            color: '#1e293b',
            fontSize: '13px',
            fontWeight: 500,
            transition: 'background 0.2s',
          }}
        >
          <span style={{ fontSize: '16px' }}>📊</span>
          Abrir Painel Web
          <span style={{ marginLeft: 'auto', color: '#94a3b8', fontSize: '12px' }}>↗</span>
        </a>

        <a
          href="https://app.imoweb.com.br/properties"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 16px',
            backgroundColor: '#fff',
            borderRadius: '10px',
            border: '1px solid #f1f5f9',
            textDecoration: 'none',
            color: '#1e293b',
            fontSize: '13px',
            fontWeight: 500,
            transition: 'background 0.2s',
          }}
        >
          <span style={{ fontSize: '16px' }}>🏠</span>
          Gerenciar Imóveis
          <span style={{ marginLeft: 'auto', color: '#94a3b8', fontSize: '12px' }}>↗</span>
        </a>

        <a
          href="https://app.imoweb.com.br/billing"
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '12px 16px',
            backgroundColor: '#fff',
            borderRadius: '10px',
            border: '1px solid #f1f5f9',
            textDecoration: 'none',
            color: '#1e293b',
            fontSize: '13px',
            fontWeight: 500,
            transition: 'background 0.2s',
          }}
        >
          <span style={{ fontSize: '16px' }}>💳</span>
          Assinatura e Pagamento
          <span style={{ marginLeft: 'auto', color: '#94a3b8', fontSize: '12px' }}>↗</span>
        </a>
      </div>

      {/* ─── Logout ──────────────────────────────────────────────────── */}
      <button
        onClick={onLogout}
        style={{
          width: '100%',
          padding: '10px',
          border: '1px solid #fecaca',
          borderRadius: '10px',
          backgroundColor: 'transparent',
          color: '#ef4444',
          fontSize: '13px',
          fontWeight: 600,
          fontFamily: "'Inter', system-ui, sans-serif",
          cursor: 'pointer',
          transition: 'all 0.2s',
          marginTop: '4px',
        }}
      >
        Sair da conta
      </button>
    </div>
  );
};
