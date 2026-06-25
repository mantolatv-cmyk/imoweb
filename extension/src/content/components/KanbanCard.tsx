// =============================================================================
// ImoWeb — Kanban Card Component
// Card individual de lead no quadro Kanban. Suporta drag-and-drop.
// =============================================================================

import React from 'react';
import type { Lead } from '../../shared/types';

interface KanbanCardProps {
  lead: Lead;
  stageColor: string;
  onDragStart: () => void;
  onDragEnd: () => void;
  onClick: () => void;
}

export const KanbanCard: React.FC<KanbanCardProps> = ({
  lead,
  stageColor,
  onDragStart,
  onDragEnd,
  onClick,
}) => {
  return (
    <div
      className="imw-kanban-card"
      draggable
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move';
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      onClick={onClick}
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '8px',
        padding: '10px 12px',
        border: '1px solid #f1f5f9',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
        cursor: 'pointer',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Indicador lateral de cor */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: '3px',
          backgroundColor: stageColor,
          borderRadius: '8px 0 0 8px',
        }}
      />

      {/* ─── Lead Info ─────────────────────────────────────────────── */}
      <div style={{ marginLeft: '4px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '4px',
          }}
        >
          <span
            style={{
              fontSize: '13px',
              fontWeight: 600,
              color: '#1e293b',
              letterSpacing: '-0.01em',
              lineHeight: 1.3,
            }}
          >
            {lead.name}
          </span>
        </div>

        <div
          style={{
            fontSize: '11px',
            color: '#64748b',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <span>📱 {lead.phone}</span>
        </div>

        {/* Notas resumidas */}
        {lead.notes && (
          <p
            style={{
              margin: '6px 0 0 0',
              fontSize: '11px',
              color: '#94a3b8',
              lineHeight: 1.4,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {lead.notes}
          </p>
        )}

        {/* Tags de qualificação IA (se disponíveis) */}
        {(lead.budget || lead.region) && (
          <div
            style={{
              display: 'flex',
              gap: '4px',
              marginTop: '6px',
              flexWrap: 'wrap',
            }}
          >
            {lead.budget && (
              <span
                style={{
                  fontSize: '10px',
                  padding: '2px 6px',
                  borderRadius: '6px',
                  backgroundColor: '#ecfdf5',
                  color: '#059669',
                  fontWeight: 500,
                }}
              >
                💰 {lead.budget}
              </span>
            )}
            {lead.region && (
              <span
                style={{
                  fontSize: '10px',
                  padding: '2px 6px',
                  borderRadius: '6px',
                  backgroundColor: '#eff6ff',
                  color: '#2563eb',
                  fontWeight: 500,
                }}
              >
                📍 {lead.region}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
