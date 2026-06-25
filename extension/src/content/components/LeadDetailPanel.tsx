// =============================================================================
// ImoWeb — Lead Detail Panel
// Painel de detalhes do lead selecionado. Mostra informações de contato,
// etapa do funil, dados de qualificação IA e permite ações rápidas.
// =============================================================================

import React, { useState } from 'react';
import { KanbanStage, KANBAN_STAGE_CONFIG, type Lead } from '../../shared/types';
import { sendToBackground } from '../../shared/messaging';

interface LeadDetailPanelProps {
  lead: Lead | null;
}

const STAGE_OPTIONS = Object.entries(KANBAN_STAGE_CONFIG).map(([key, config]) => ({
  value: key as KanbanStage,
  label: config.label,
  color: config.color,
}));

export const LeadDetailPanel: React.FC<LeadDetailPanelProps> = ({ lead }) => {
  const [isQualifying, setIsQualifying] = useState(false);
  const [notes, setNotes] = useState(lead?.notes || '');

  if (!lead) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          padding: '40px 20px',
          textAlign: 'center',
          color: '#94a3b8',
        }}
      >
        <div style={{ fontSize: '48px', marginBottom: '12px' }}>👤</div>
        <p style={{ margin: 0, fontSize: '14px', fontWeight: 500 }}>
          Nenhum lead selecionado
        </p>
        <p style={{ margin: '6px 0 0', fontSize: '12px' }}>
          Clique em um lead no Kanban para ver os detalhes.
        </p>
      </div>
    );
  }

  const stageConfig = KANBAN_STAGE_CONFIG[lead.currentStage];

  const handleQualifyWithAI = async () => {
    setIsQualifying(true);
    try {
      // Coletar mensagens recentes da conversa ativa (simplificado)
      const messages = extractRecentMessages();
      await sendToBackground({
        type: 'QUALIFY_LEAD',
        payload: { leadId: lead.id, messages },
      });
    } catch (error) {
      console.error('[ImoWeb] Erro na qualificação IA:', error);
    } finally {
      setIsQualifying(false);
    }
  };

  const handleStageChange = async (newStage: string) => {
    try {
      await sendToBackground({
        type: 'UPDATE_LEAD_STAGE',
        payload: { leadId: lead.id, stage: newStage },
      });
    } catch (error) {
      console.error('[ImoWeb] Erro ao mudar etapa:', error);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {/* ─── Header ──────────────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '16px',
          backgroundColor: '#f8fafc',
          borderRadius: '12px',
          border: '1px solid #f1f5f9',
        }}
      >
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            background: `linear-gradient(135deg, ${stageConfig.color}40, ${stageConfig.color}20)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            flexShrink: 0,
          }}
        >
          👤
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3
            style={{
              margin: 0,
              fontSize: '16px',
              fontWeight: 700,
              color: '#0f172a',
            }}
          >
            {lead.name}
          </h3>
          <p
            style={{
              margin: '2px 0 0',
              fontSize: '12px',
              color: '#64748b',
            }}
          >
            📱 {lead.phone}
          </p>
        </div>
      </div>

      {/* ─── Stage Selector ──────────────────────────────────────────── */}
      <div>
        <label
          style={{
            display: 'block',
            fontSize: '11px',
            fontWeight: 600,
            color: '#64748b',
            marginBottom: '6px',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          Etapa do Funil
        </label>
        <select
          value={lead.currentStage}
          onChange={(e) => handleStageChange(e.target.value)}
          style={{
            width: '100%',
            padding: '10px 12px',
            border: `2px solid ${stageConfig.color}40`,
            borderRadius: '10px',
            fontSize: '13px',
            fontWeight: 600,
            fontFamily: "'Inter', system-ui, sans-serif",
            color: stageConfig.color,
            backgroundColor: stageConfig.bgColor,
            cursor: 'pointer',
            outline: 'none',
            appearance: 'auto',
          }}
        >
          {STAGE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* ─── AI Qualification ─────────────────────────────────────────── */}
      <div
        style={{
          padding: '14px',
          backgroundColor: '#faf5ff',
          borderRadius: '12px',
          border: '1px solid #e9d5ff',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '10px',
          }}
        >
          <span
            style={{
              fontSize: '12px',
              fontWeight: 600,
              color: '#7c3aed',
            }}
          >
            🤖 Qualificação IA
          </span>
          <button
            onClick={handleQualifyWithAI}
            disabled={isQualifying}
            style={{
              padding: '5px 12px',
              border: 'none',
              borderRadius: '8px',
              backgroundColor: isQualifying ? '#d8b4fe' : '#7c3aed',
              color: '#fff',
              fontSize: '11px',
              fontWeight: 600,
              fontFamily: "'Inter', system-ui, sans-serif",
              cursor: isQualifying ? 'wait' : 'pointer',
              transition: 'background 0.2s',
            }}
          >
            {isQualifying ? '⏳ Analisando...' : '🔍 Qualificar'}
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '8px',
          }}
        >
          <InfoChip label="Orçamento" value={lead.budget} icon="💰" />
          <InfoChip label="Região" value={lead.region} icon="📍" />
          <InfoChip label="Tipo" value={lead.propertyType} icon="🏠" />
          <InfoChip label="Prontidão" value={lead.purchaseReadiness} icon="⚡" />
        </div>
      </div>

      {/* ─── Notes ────────────────────────────────────────────────────── */}
      <div>
        <label
          style={{
            display: 'block',
            fontSize: '11px',
            fontWeight: 600,
            color: '#64748b',
            marginBottom: '6px',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
          }}
        >
          Anotações
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Adicione observações sobre o lead..."
          rows={4}
          style={{
            width: '100%',
            padding: '10px 12px',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            fontSize: '13px',
            fontFamily: "'Inter', system-ui, sans-serif",
            backgroundColor: '#f8fafc',
            resize: 'vertical',
            outline: 'none',
            transition: 'border-color 0.2s',
            boxSizing: 'border-box',
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = '#0c8de9';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = '#e2e8f0';
          }}
        />
      </div>

      {/* ─── Quick Actions ────────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
        }}
      >
        <ActionButton label="📅 Agendar" color="#f59e0b" />
        <ActionButton label="📝 Salvar" color="#0c8de9" />
      </div>
    </div>
  );
};

// ─── Sub-components ────────────────────────────────────────────────────────

const InfoChip: React.FC<{ label: string; value?: string; icon: string }> = ({
  label,
  value,
  icon,
}) => (
  <div
    style={{
      padding: '8px 10px',
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      border: '1px solid #f1f5f9',
    }}
  >
    <span style={{ fontSize: '10px', color: '#94a3b8', display: 'block' }}>
      {icon} {label}
    </span>
    <span
      style={{
        fontSize: '12px',
        fontWeight: 600,
        color: value ? '#1e293b' : '#cbd5e1',
        marginTop: '2px',
        display: 'block',
      }}
    >
      {value || '—'}
    </span>
  </div>
);

const ActionButton: React.FC<{ label: string; color: string }> = ({ label, color }) => (
  <button
    style={{
      flex: 1,
      padding: '10px',
      border: 'none',
      borderRadius: '10px',
      backgroundColor: color,
      color: '#fff',
      fontSize: '12px',
      fontWeight: 600,
      fontFamily: "'Inter', system-ui, sans-serif",
      cursor: 'pointer',
      transition: 'opacity 0.2s',
    }}
    onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.9')}
    onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
  >
    {label}
  </button>
);

// ─── Helpers ──────────────────────────────────────────────────────────────

/**
 * Extrai mensagens recentes da conversa ativa no WhatsApp.
 * Retorna um array de strings com o conteúdo das mensagens.
 */
function extractRecentMessages(): string[] {
  const messages: string[] = [];
  const messageElements = document.querySelectorAll(
    '[data-testid="msg-container"] span.selectable-text',
  );

  // Últimas 20 mensagens
  const recent = Array.from(messageElements).slice(-20);
  recent.forEach((el) => {
    const text = el.textContent?.trim();
    if (text) {
      messages.push(text);
    }
  });

  return messages;
}
