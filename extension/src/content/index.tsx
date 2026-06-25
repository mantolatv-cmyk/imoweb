// =============================================================================
// ImoWeb — Content Script Entry Point
// Ponto de entrada do content script injetado no WhatsApp Web.
// Inicializa o DOM Observer, injeta a Sidebar React e os badges nos chats.
// =============================================================================

import React from 'react';
import ReactDOM from 'react-dom/client';
import { SidebarContainer } from './components/SidebarContainer';
import { domObserver } from './domObserver';
import { queryDom } from './domSelectors';
import { injectChatBadges, removeAllBadges } from './chatBadgeInjector';
import { storageManager } from '../shared/storage';
import type { Lead } from '../shared/types';

/** ID do container raiz da sidebar */
const SIDEBAR_ROOT_ID = 'imoweb-sidebar-root';

/**
 * Inicialização principal do content script.
 * Aguarda o DOM do WhatsApp estar pronto e então injeta os componentes.
 */
async function initialize(): Promise<void> {
  console.log('[ImoWeb] 🚀 Extensão ImoWeb inicializando...');

  // Verificar autenticação antes de iniciar
  const isAuthenticated = await storageManager.isAuthenticated();
  if (!isAuthenticated) {
    console.log('[ImoWeb] ⚠️ Usuário não autenticado. Sidebar será exibida em modo limitado.');
  }

  // Aguardar o DOM do WhatsApp estar pronto
  domObserver.onReady(() => {
    console.log('[ImoWeb] ✅ DOM pronto. Injetando componentes...');

    // 1. Injetar a sidebar React
    injectSidebar();

    // 2. Injetar badges nos chats (se autenticado)
    if (isAuthenticated) {
      loadAndInjectBadges();
    }

    // 3. Observar mudanças na conversa ativa
    domObserver.watchElement('conversationHeader', () => {
      // Atualizar badges quando o usuário navega entre conversas
      if (isAuthenticated) {
        loadAndInjectBadges();
      }
    });
  });

  // Iniciar observação
  domObserver.start();

  // Observar mudanças de autenticação para re-injetar
  storageManager.onChange((changes) => {
    if (changes.authToken) {
      if (changes.authToken.newValue) {
        loadAndInjectBadges();
      } else {
        removeAllBadges();
      }
    }
  });
}

/**
 * Injeta o container raiz da sidebar e renderiza o componente React.
 * Usa uma div regular (não Shadow DOM nesta v1 para simplificar).
 */
function injectSidebar(): void {
  // Verificar se já foi injetado
  if (document.getElementById(SIDEBAR_ROOT_ID)) {
    console.log('[ImoWeb] Sidebar já injetada. Ignorando.');
    return;
  }

  // Criar container raiz
  const sidebarRoot = document.createElement('div');
  sidebarRoot.id = SIDEBAR_ROOT_ID;

  // Injetar no body (a sidebar é posicionada com position: fixed)
  document.body.appendChild(sidebarRoot);

  // Renderizar componente React
  const root = ReactDOM.createRoot(sidebarRoot);
  root.render(
    <React.StrictMode>
      <SidebarContainer />
    </React.StrictMode>,
  );

  console.log('[ImoWeb] ✅ Sidebar injetada com sucesso.');
}

/**
 * Carrega leads do cache local e injeta badges nos chats.
 */
async function loadAndInjectBadges(): Promise<void> {
  try {
    const leads: Lead[] = await storageManager.get('leadsCache');
    if (leads.length > 0) {
      injectChatBadges(leads);
      console.log(`[ImoWeb] ✅ ${leads.length} badges injetados.`);
    }
  } catch (error) {
    console.error('[ImoWeb] Erro ao injetar badges:', error);
  }
}

// ─── Boot ─────────────────────────────────────────────────────────────────

initialize().catch((error) => {
  console.error('[ImoWeb] ❌ Erro fatal na inicialização:', error);
});
