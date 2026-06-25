// =============================================================================
// ImoWeb — Catálogo Rápido de Imóveis
// Aba dentro da sidebar onde o corretor visualiza seus imóveis cadastrados.
// Ao clicar em um imóvel, gera mensagem formatada e cola no input do WhatsApp.
// =============================================================================

import React, { useState, useEffect } from 'react';
import { PropertyCard } from './PropertyCard';
import { queryDom } from '../domSelectors';
import { sendToBackground } from '../../shared/messaging';
import type { Property } from '../../shared/types';

export const CatalogPanel: React.FC = () => {
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    setIsLoading(true);
    try {
      const response = await sendToBackground<{ success: boolean; data: Property[] }>({
        type: 'GET_PROPERTIES',
      });
      if (response?.data) {
        setProperties(response.data);
      }
    } catch (error) {
      console.error('[ImoWeb] Erro ao carregar imóveis:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Gera a mensagem formatada do imóvel e cola no input do WhatsApp.
   */
  const handleSendToChat = (property: Property) => {
    const message = generatePropertyMessage(property);
    pasteIntoWhatsAppInput(message);
    setCopiedId(property.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filtro de busca
  const filteredProperties = properties.filter((p) =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.address.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* ─── Header ──────────────────────────────────────────────────── */}
      <div style={{ marginBottom: '16px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '12px',
          }}
        >
          <h2
            style={{
              margin: 0,
              fontSize: '15px',
              fontWeight: 700,
              color: '#0f172a',
            }}
          >
            Catálogo de Imóveis
          </h2>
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
            {filteredProperties.length} imóveis
          </span>
        </div>

        {/* ─── Search ──────────────────────────────────────────────── */}
        <input
          type="text"
          placeholder="🔍  Buscar por título, código ou endereço..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: '100%',
            padding: '10px 14px',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            fontSize: '13px',
            fontFamily: "'Inter', system-ui, sans-serif",
            backgroundColor: '#f8fafc',
            outline: 'none',
            transition: 'border-color 0.2s, box-shadow 0.2s',
            boxSizing: 'border-box',
          }}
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

      {/* ─── Property List ───────────────────────────────────────────── */}
      {isLoading ? (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            padding: '40px 0',
            color: '#94a3b8',
            fontSize: '13px',
          }}
        >
          Carregando imóveis...
        </div>
      ) : filteredProperties.length === 0 ? (
        <div
          style={{
            textAlign: 'center',
            padding: '40px 20px',
            color: '#94a3b8',
          }}
        >
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>🏠</div>
          <p style={{ margin: 0, fontSize: '13px' }}>
            {searchTerm ? 'Nenhum imóvel encontrado.' : 'Nenhum imóvel cadastrado.'}
          </p>
          <p style={{ margin: '4px 0 0', fontSize: '11px' }}>
            Cadastre imóveis pelo painel web para vê-los aqui.
          </p>
        </div>
      ) : (
        <div
          className="imw-scrollbar"
          style={{
            flex: 1,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
          }}
        >
          {filteredProperties.map((property) => (
            <PropertyCard
              key={property.id}
              property={property}
              onSendToChat={() => handleSendToChat(property)}
              isCopied={copiedId === property.id}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// =============================================================================
// Helpers
// =============================================================================

/**
 * Gera a mensagem formatada com ficha técnica do imóvel.
 */
function generatePropertyMessage(property: Property): string {
  const typeLabel = property.type === 'VENDA' ? '🏷️ Venda' : '🔑 Locação';
  const price = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(property.price);

  let message = `🏠 *${property.title}*\n`;
  message += `📋 Código: ${property.code}\n`;
  message += `${typeLabel}\n`;
  message += `💰 *${price}*\n\n`;
  message += `📍 ${property.address}\n`;
  message += `🛏️ ${property.bedrooms} quarto(s) | 🚿 ${property.bathrooms} banheiro(s)`;

  if (property.area) {
    message += ` | 📐 ${property.area}m²`;
  }

  message += '\n\n';
  message += '📸 Fotos e mais detalhes: [link do imóvel]\n';

  if (property.pdfUrl) {
    message += `📄 Ficha completa: ${property.pdfUrl}\n`;
  }

  message += '\n_Enviado via ImoWeb CRM_';

  return message;
}

/**
 * Cola o texto formatado no campo de input de mensagem do WhatsApp Web.
 * Simula uma inserção via clipboard para preservar a formatação.
 */
function pasteIntoWhatsAppInput(text: string): void {
  const inputElement = queryDom('messageInput');
  if (!inputElement) {
    console.error('[ImoWeb] Não foi possível encontrar o campo de input do WhatsApp.');
    alert('ImoWeb: Abra uma conversa no WhatsApp antes de enviar o imóvel.');
    return;
  }

  // Focar no input
  (inputElement as HTMLElement).focus();

  // Simular colagem via execCommand (preserva a formatação do WhatsApp)
  const clipboardData = new DataTransfer();
  clipboardData.setData('text/plain', text);

  const pasteEvent = new ClipboardEvent('paste', {
    bubbles: true,
    cancelable: true,
    clipboardData: clipboardData,
  });

  inputElement.dispatchEvent(pasteEvent);

  // Fallback: inserir via InputEvent se o paste não funcionar
  if (!(inputElement as HTMLElement).textContent?.includes(text.substring(0, 20))) {
    const inputEvent = new InputEvent('input', {
      bubbles: true,
      cancelable: true,
      inputType: 'insertText',
      data: text,
    });
    inputElement.dispatchEvent(inputEvent);
  }
}
