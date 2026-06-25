// =============================================================================
// ImoWeb — Kanban Board Component
// Quadro Kanban com as 7 etapas do funil imobiliário.
// Suporta drag-and-drop para mover leads entre etapas.
// =============================================================================

import React, { useState, useEffect, useCallback } from 'react';
import { KanbanColumn } from './KanbanColumn';
import { KanbanStage, KANBAN_STAGE_CONFIG, type Lead } from '../../shared/types';
import { sendToBackground } from '../../shared/messaging';

/** Ordem das colunas do Kanban */
const KANBAN_COLUMNS: KanbanStage[] = [
  KanbanStage.LEAD_RECEBIDO,
  KanbanStage.PRIMEIRO_CONTATO,
  KanbanStage.VISITA_AGENDADA,
  KanbanStage.PROPOSTA_ENVIADA,
  KanbanStage.ANALISE_CREDITO,
  KanbanStage.CONTRATO_FECHAMENTO,
  KanbanStage.POS_VENDA,
];

interface KanbanBoardProps {
  onSelectLead: (lead: Lead) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({ onSelectLead }) => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [draggedLead, setDraggedLead] = useState<Lead | null>(null);

  // Carregar leads da API via background service worker
  useEffect(() => {
    loadLeads();
  }, []);

  const loadLeads = async () => {
    setIsLoading(true);
    try {
      const response = await sendToBackground<{ success: boolean; data: Lead[] }>({
        type: 'GET_LEADS',
      });
      if (response?.data) {
        setLeads(response.data);
      }
    } catch (error) {
      console.error('[ImoWeb] Erro ao carregar leads:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Agrupar leads por etapa
  const leadsByStage = useCallback(() => {
    const grouped: Record<KanbanStage, Lead[]> = {} as Record<KanbanStage, Lead[]>;
    KANBAN_COLUMNS.forEach((stage) => {
      grouped[stage] = [];
    });
    leads.forEach((lead) => {
      if (grouped[lead.currentStage]) {
        grouped[lead.currentStage].push(lead);
      }
    });
    return grouped;
  }, [leads]);

  // ─── Drag & Drop ──────────────────────────────────────────────────────

  const handleDragStart = (lead: Lead) => {
    setDraggedLead(lead);
  };

  const handleDragEnd = () => {
    setDraggedLead(null);
  };

  const handleDrop = async (targetStage: KanbanStage) => {
    if (!draggedLead || draggedLead.currentStage === targetStage) {
      setDraggedLead(null);
      return;
    }

    // Atualização otimista no UI
    setLeads((prev) =>
      prev.map((l) =>
        l.id === draggedLead.id ? { ...l, currentStage: targetStage } : l,
      ),
    );

    setDraggedLead(null);

    // Sincronizar com a API
    try {
      await sendToBackground({
        type: 'UPDATE_LEAD_STAGE',
        payload: { leadId: draggedLead.id, stage: targetStage },
      });
    } catch (error) {
      console.error('[ImoWeb] Erro ao atualizar etapa do lead:', error);
      // Reverter em caso de erro
      loadLeads();
    }
  };

  const grouped = leadsByStage();

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* ─── Header ──────────────────────────────────────────────────── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: '15px',
            fontWeight: 700,
            color: '#0f172a',
            letterSpacing: '-0.01em',
          }}
        >
          Funil de Vendas
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              fontSize: '11px',
              color: '#64748b',
              backgroundColor: '#f1f5f9',
              padding: '4px 10px',
              borderRadius: '12px',
              fontWeight: 500,
            }}
          >
            {leads.length} leads
          </span>
          <button
            onClick={loadLeads}
            style={{
              background: 'none',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              cursor: 'pointer',
              padding: '4px 8px',
              fontSize: '12px',
              color: '#64748b',
              transition: 'all 0.2s',
            }}
            title="Recarregar leads"
          >
            🔄
          </button>
        </div>
      </div>

      {/* ─── Loading State ───────────────────────────────────────────── */}
      {isLoading ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '40px 0',
            color: '#94a3b8',
            fontSize: '13px',
          }}
        >
          <span style={{ animation: 'spin 1s linear infinite', display: 'inline-block' }}>⏳</span>
          &nbsp; Carregando leads...
        </div>
      ) : (
        /* ─── Kanban Columns ─────────────────────────────────────────── */
        <div
          className="imw-scrollbar"
          style={{
            flex: 1,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px',
          }}
        >
          {KANBAN_COLUMNS.map((stage) => (
            <KanbanColumn
              key={stage}
              stage={stage}
              config={KANBAN_STAGE_CONFIG[stage]}
              leads={grouped[stage]}
              isDragTarget={draggedLead !== null && draggedLead.currentStage !== stage}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDrop={() => handleDrop(stage)}
              onSelectLead={onSelectLead}
            />
          ))}
        </div>
      )}
    </div>
  );
};
