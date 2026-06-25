// =============================================================================
// ImoWeb — Kanban Column Component
// Coluna individual do quadro Kanban, representando uma etapa do funil.
// =============================================================================

import React, { useState } from 'react';
import { KanbanCard } from './KanbanCard';
import type { Lead } from '../../shared/types';

interface ColumnConfig {
  label: string;
  color: string;
  bgColor: string;
}

interface KanbanColumnProps {
  stage: string;
  config: ColumnConfig;
  leads: Lead[];
  isDragTarget: boolean;
  onDragStart: (lead: Lead) => void;
  onDragEnd: () => void;
  onDrop: () => void;
  onSelectLead: (lead: Lead) => void;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  config,
  leads,
  isDragTarget,
  onDragStart,
  onDragEnd,
  onDrop,
  onSelectLead,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (isDragTarget) {
      setIsDragOver(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    onDrop();
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        borderRadius: '12px',
        border: isDragOver
          ? `2px dashed ${config.color}`
          : '1px solid #e2e8f0',
        backgroundColor: isDragOver ? `${config.bgColor}` : '#fafbfc',
        transition: 'all 0.2s ease',
        overflow: 'hidden',
      }}
    >
      {/* ─── Column Header ─────────────────────────────────────────── */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '10px 14px',
          border: 'none',
          backgroundColor: 'transparent',
          cursor: 'pointer',
          fontFamily: "'Inter', system-ui, sans-serif",
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div
            style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              backgroundColor: config.color,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              fontSize: '13px',
              fontWeight: 600,
              color: '#1e293b',
              letterSpacing: '-0.01em',
            }}
          >
            {config.label}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 600,
              color: config.color,
              backgroundColor: config.bgColor,
              padding: '2px 8px',
              borderRadius: '10px',
            }}
          >
            {leads.length}
          </span>
          <span
            style={{
              fontSize: '10px',
              color: '#94a3b8',
              transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s',
            }}
          >
            ▼
          </span>
        </div>
      </button>

      {/* ─── Cards ─────────────────────────────────────────────────── */}
      {!isCollapsed && leads.length > 0 && (
        <div
          style={{
            padding: '0 10px 10px 10px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
          }}
        >
          {leads.map((lead) => (
            <KanbanCard
              key={lead.id}
              lead={lead}
              stageColor={config.color}
              onDragStart={() => onDragStart(lead)}
              onDragEnd={onDragEnd}
              onClick={() => onSelectLead(lead)}
            />
          ))}
        </div>
      )}

      {/* ─── Empty State ───────────────────────────────────────────── */}
      {!isCollapsed && leads.length === 0 && (
        <div
          style={{
            padding: '12px 14px',
            fontSize: '12px',
            color: '#94a3b8',
            textAlign: 'center',
            fontStyle: 'italic',
          }}
        >
          Nenhum lead nesta etapa
        </div>
      )}
    </div>
  );
};
