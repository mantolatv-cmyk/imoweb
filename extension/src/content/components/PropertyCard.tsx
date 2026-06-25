// =============================================================================
// ImoWeb — Property Card Component
// Card de imóvel no Catálogo Rápido com preview e botão de enviar para o chat.
// =============================================================================

import React from 'react';
import type { Property } from '../../shared/types';

interface PropertyCardProps {
  property: Property;
  onSendToChat: () => void;
  isCopied: boolean;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  onSendToChat,
  isCopied,
}) => {
  const price = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(property.price);

  const typeLabel = property.type === 'VENDA' ? 'Venda' : 'Locação';
  const typeColor = property.type === 'VENDA' ? '#059669' : '#2563eb';
  const typeBg = property.type === 'VENDA' ? '#ecfdf5' : '#eff6ff';

  return (
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '12px',
        border: '1px solid #f1f5f9',
        overflow: 'hidden',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
        transition: 'box-shadow 0.2s, transform 0.2s',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.08)';
        e.currentTarget.style.transform = 'translateY(-1px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = '0 1px 3px rgba(0, 0, 0, 0.04)';
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {/* ─── Image Preview ──────────────────────────────────────────── */}
      {property.imageUrls.length > 0 && (
        <div
          style={{
            height: '120px',
            backgroundImage: `url(${property.imageUrls[0]})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            position: 'relative',
          }}
        >
          {/* Type Badge */}
          <span
            style={{
              position: 'absolute',
              top: '8px',
              left: '8px',
              fontSize: '10px',
              fontWeight: 600,
              padding: '3px 8px',
              borderRadius: '6px',
              backgroundColor: typeBg,
              color: typeColor,
            }}
          >
            {typeLabel}
          </span>
          {/* Image count */}
          {property.imageUrls.length > 1 && (
            <span
              style={{
                position: 'absolute',
                bottom: '8px',
                right: '8px',
                fontSize: '10px',
                fontWeight: 500,
                padding: '3px 8px',
                borderRadius: '6px',
                backgroundColor: 'rgba(0,0,0,0.6)',
                color: '#fff',
              }}
            >
              📷 {property.imageUrls.length}
            </span>
          )}
        </div>
      )}

      {/* ─── Property Details ──────────────────────────────────────── */}
      <div style={{ padding: '12px 14px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            marginBottom: '6px',
          }}
        >
          <div style={{ flex: 1 }}>
            <h3
              style={{
                margin: 0,
                fontSize: '14px',
                fontWeight: 600,
                color: '#0f172a',
                lineHeight: 1.3,
              }}
            >
              {property.title}
            </h3>
            <p
              style={{
                margin: '2px 0 0',
                fontSize: '11px',
                color: '#94a3b8',
              }}
            >
              Cód. {property.code}
            </p>
          </div>
          <span
            style={{
              fontSize: '14px',
              fontWeight: 700,
              color: '#059669',
              whiteSpace: 'nowrap',
              marginLeft: '8px',
            }}
          >
            {price}
          </span>
        </div>

        {/* ─── Specs ──────────────────────────────────────────────── */}
        <div
          style={{
            display: 'flex',
            gap: '12px',
            fontSize: '11px',
            color: '#64748b',
            marginBottom: '10px',
          }}
        >
          <span>🛏️ {property.bedrooms}</span>
          <span>🚿 {property.bathrooms}</span>
          {property.area && <span>📐 {property.area}m²</span>}
        </div>

        <p
          style={{
            margin: 0,
            fontSize: '11px',
            color: '#94a3b8',
            lineHeight: 1.3,
            display: '-webkit-box',
            WebkitLineClamp: 1,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          📍 {property.address}
        </p>

        {/* ─── Send to Chat Button ─────────────────────────────────── */}
        <button
          onClick={onSendToChat}
          style={{
            width: '100%',
            marginTop: '10px',
            padding: '8px 12px',
            border: 'none',
            borderRadius: '8px',
            backgroundColor: isCopied ? '#059669' : '#0c8de9',
            color: '#ffffff',
            fontSize: '12px',
            fontWeight: 600,
            fontFamily: "'Inter', system-ui, sans-serif",
            cursor: 'pointer',
            transition: 'all 0.2s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
          }}
          onMouseEnter={(e) => {
            if (!isCopied) {
              e.currentTarget.style.backgroundColor = '#0159a1';
            }
          }}
          onMouseLeave={(e) => {
            if (!isCopied) {
              e.currentTarget.style.backgroundColor = '#0c8de9';
            }
          }}
        >
          {isCopied ? '✅ Colado no chat!' : '📨 Enviar para o Chat'}
        </button>
      </div>
    </div>
  );
};
