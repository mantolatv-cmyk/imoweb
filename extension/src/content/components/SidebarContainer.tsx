// =============================================================================
// ImoWeb — Sidebar Container (Componente Principal Injetado)
// Sidebar colapsável injetada ao lado do painel principal do WhatsApp Web.
// Contém abas: Kanban | Catálogo | Lead
// =============================================================================

import React, { useState, useEffect } from 'react';
import { KanbanBoard } from './KanbanBoard';
import { CatalogPanel } from './CatalogPanel';
import { LeadDetailPanel } from './LeadDetailPanel';
import { storageManager } from '../../shared/storage';
import type { Lead } from '../../shared/types';

/** Abas disponíveis na sidebar */
type SidebarTab = 'kanban' | 'catalog' | 'lead';

const TAB_CONFIG: { key: SidebarTab; label: string; icon: string }[] = [
  { key: 'kanban', label: 'Kanban', icon: '📋' },
  { key: 'catalog', label: 'Catálogo', icon: '🏠' },
  { key: 'lead', label: 'Lead', icon: '👤' },
];

export const SidebarContainer: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState<SidebarTab>('kanban');
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Carregar estado persistido do storage
  useEffect(() => {
    const loadState = async () => {
      const expanded = await storageManager.get('sidebarExpanded');
      const tab = await storageManager.get('sidebarActiveTab');
      const authenticated = await storageManager.isAuthenticated();
      setIsExpanded(expanded);
      setActiveTab(tab);
      setIsAuthenticated(authenticated);
    };
    loadState();

    // Observar mudanças de autenticação
    const unsubscribe = storageManager.onChange((changes) => {
      if (changes.authToken) {
        setIsAuthenticated(changes.authToken.newValue !== null);
      }
    });

    return () => unsubscribe();
  }, []);

  // Persistir estado ao mudar
  const handleToggleExpand = async () => {
    const newState = !isExpanded;
    setIsExpanded(newState);
    await storageManager.set('sidebarExpanded', newState);
  };

  const handleTabChange = async (tab: SidebarTab) => {
    setActiveTab(tab);
    await storageManager.set('sidebarActiveTab', tab);
  };

  const handleSelectLead = (lead: Lead) => {
    setSelectedLead(lead);
    setActiveTab('lead');
  };

  if (!isAuthenticated) {
    return (
      <div
        className="imw-sidebar--collapsed"
        style={{
          position: 'fixed',
          right: 0,
          top: 0,
          height: '100vh',
          width: '48px',
          backgroundColor: '#ffffff',
          borderLeft: '1px solid #e2e8f0',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          paddingTop: '16px',
        }}
      >
        <button
          onClick={handleToggleExpand}
          className="imw-toggle-btn"
          title="ImoWeb — Faça login para começar"
          style={{ cursor: 'pointer', background: 'none', border: 'none' }}
        >
          <span style={{ fontSize: '24px' }}>🏠</span>
        </button>
      </div>
    );
  }

  return (
    <div
      className={`imw-sidebar ${isExpanded ? 'imw-sidebar--expanded' : 'imw-sidebar--collapsed'}`}
      style={{
        position: 'fixed',
        right: 0,
        top: 0,
        height: '100vh',
        width: isExpanded ? '380px' : '48px',
        backgroundColor: '#ffffff',
        borderLeft: '1px solid #e2e8f0',
        boxShadow: isExpanded ? '-4px 0 24px rgba(0, 0, 0, 0.08)' : 'none',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        overflow: 'hidden',
        fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
      }}
    >
      {/* ─── Header ───────────────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: isExpanded ? 'space-between' : 'center',
          padding: isExpanded ? '16px 20px' : '16px 8px',
          background: 'linear-gradient(135deg, #0c8de9 0%, #0159a1 100%)',
          color: '#ffffff',
          flexShrink: 0,
        }}
      >
        {isExpanded && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '20px' }}>🏠</span>
            <div>
              <h1 style={{ margin: 0, fontSize: '16px', fontWeight: 700, letterSpacing: '-0.01em' }}>
                ImoWeb
              </h1>
              <p style={{ margin: 0, fontSize: '11px', opacity: 0.85, fontWeight: 400 }}>
                CRM Imobiliário
              </p>
            </div>
          </div>
        )}
        <button
          onClick={handleToggleExpand}
          style={{
            background: 'rgba(255,255,255,0.15)',
            border: 'none',
            borderRadius: '8px',
            color: '#fff',
            cursor: 'pointer',
            padding: '6px 8px',
            fontSize: '14px',
            transition: 'background 0.2s',
          }}
          title={isExpanded ? 'Recolher sidebar' : 'Expandir sidebar'}
        >
          {isExpanded ? '◀' : '▶'}
        </button>
      </div>

      {/* ─── Tabs ─────────────────────────────────────────────────────── */}
      {isExpanded && (
        <>
          <div
            style={{
              display: 'flex',
              borderBottom: '1px solid #e2e8f0',
              flexShrink: 0,
            }}
          >
            {TAB_CONFIG.map((tab) => (
              <button
                key={tab.key}
                onClick={() => handleTabChange(tab.key)}
                style={{
                  flex: 1,
                  padding: '12px 8px',
                  border: 'none',
                  backgroundColor: activeTab === tab.key ? '#f8fafc' : 'transparent',
                  borderBottom: activeTab === tab.key ? '2px solid #0c8de9' : '2px solid transparent',
                  color: activeTab === tab.key ? '#0c8de9' : '#64748b',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: activeTab === tab.key ? 600 : 400,
                  fontFamily: "'Inter', system-ui, sans-serif",
                  transition: 'all 0.2s',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <span style={{ fontSize: '16px' }}>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* ─── Content Area ───────────────────────────────────────── */}
          <div
            className="imw-scrollbar"
            style={{
              flex: 1,
              overflow: 'auto',
              padding: '16px',
            }}
          >
            {activeTab === 'kanban' && (
              <KanbanBoard onSelectLead={handleSelectLead} />
            )}
            {activeTab === 'catalog' && (
              <CatalogPanel />
            )}
            {activeTab === 'lead' && (
              <LeadDetailPanel lead={selectedLead} />
            )}
          </div>
        </>
      )}
    </div>
  );
};
