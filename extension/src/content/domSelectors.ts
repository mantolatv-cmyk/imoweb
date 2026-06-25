// =============================================================================
// ImoWeb — MÓDULO 3: Mapa Centralizado de Seletores do WhatsApp Web
// =============================================================================
// TODA manipulação do DOM do WhatsApp Web deve ler seletores deste arquivo.
// Quando o WhatsApp Web atualizar seu HTML, basta atualizar os seletores aqui.
//
// Cada seletor possui:
//   - primary: o seletor CSS principal (observado na versão atual)
//   - fallback: seletor alternativo (mais genérico, menos propenso a quebrar)
//   - description: descrição do elemento para debug
// =============================================================================

export interface DomSelectorEntry {
  primary: string;
  fallback: string;
  description: string;
}

/**
 * Mapa centralizado de seletores do WhatsApp Web.
 * Atualizado para a versão observada em Junho/2026.
 *
 * IMPORTANTE: Estes seletores podem mudar quando o WhatsApp Web atualizar.
 * Sempre que a extensão falhar em encontrar um elemento, o sistema de fallback
 * será ativado e um log será enviado à API para monitoramento.
 */
export const DOM_SELECTORS = {
  /** Painel lateral esquerdo que contém a lista de chats */
  chatListPanel: {
    primary: '#pane-side',
    fallback: '[data-testid="chat-list"]',
    description: 'Painel lateral esquerdo com a lista de conversas',
  },

  /** Container individual de cada chat na lista */
  chatListItem: {
    primary: '[data-testid="cell-frame-container"]',
    fallback: '#pane-side [role="listitem"]',
    description: 'Item individual na lista de chats',
  },

  /** Título/nome do contato dentro de um chat na lista */
  chatListItemTitle: {
    primary: '[data-testid="cell-frame-title"] span[title]',
    fallback: '#pane-side [role="listitem"] span[title]',
    description: 'Nome do contato na lista de chats',
  },

  /** Container principal da conversa ativa (área de mensagens) */
  conversationPanel: {
    primary: '#main',
    fallback: '[data-testid="conversation-panel-wrapper"]',
    description: 'Painel principal da conversa ativa',
  },

  /** Cabeçalho da conversa ativa (nome, foto, info) */
  conversationHeader: {
    primary: '#main header',
    fallback: '[data-testid="conversation-header"]',
    description: 'Cabeçalho da conversa ativa',
  },

  /** Nome do contato no cabeçalho da conversa ativa */
  conversationContactName: {
    primary: '#main header span[title]',
    fallback: '[data-testid="conversation-info-header-chat-title"]',
    description: 'Nome do contato no cabeçalho da conversa',
  },

  /** Campo de input de texto para escrever mensagens */
  messageInput: {
    primary: '[data-testid="conversation-compose-box-input"]',
    fallback: '#main footer [contenteditable="true"]',
    description: 'Campo de digitação de mensagens',
  },

  /** Botão de enviar mensagem */
  sendButton: {
    primary: '[data-testid="send"]',
    fallback: '#main footer button[aria-label*="Enviar"], #main footer button[aria-label*="Send"]',
    description: 'Botão de enviar mensagem',
  },

  /** Container do app principal do WhatsApp */
  appContainer: {
    primary: '#app',
    fallback: '[data-testid="app"]',
    description: 'Container raiz do WhatsApp Web',
  },

  /** Área onde a sidebar será injetada (ao lado do painel principal) */
  sidebarInjectionPoint: {
    primary: '#app > div > div',
    fallback: '#app [data-testid="default-app"]',
    description: 'Ponto de injeção para a sidebar ImoWeb',
  },

  /** Container de mensagens na conversa */
  messageContainer: {
    primary: '[data-testid="conversation-panel-messages"]',
    fallback: '#main [role="application"]',
    description: 'Container com as mensagens da conversa',
  },

  /** Mensagem individual (texto enviado/recebido) */
  messageItem: {
    primary: '[data-testid="msg-container"]',
    fallback: '.message-in, .message-out',
    description: 'Mensagem individual na conversa',
  },

  /** Texto dentro de uma mensagem */
  messageText: {
    primary: '[data-testid="msg-container"] span.selectable-text',
    fallback: '.message-in span.selectable-text, .message-out span.selectable-text',
    description: 'Texto de uma mensagem',
  },
} as const;

// Tipo derivado das chaves do mapa
export type DomSelectorKey = keyof typeof DOM_SELECTORS;

// =============================================================================
// Funções de consulta com fallback
// =============================================================================

/** URL da API para reportar seletores quebrados */
const SELECTOR_REPORT_ENDPOINT = '__API_URL__/webhooks/selector-report';

/**
 * Consulta o DOM usando o seletor primário. Se não encontrar, tenta o fallback.
 * Se ambos falharem, emite um log silencioso para a API e retorna null.
 *
 * @param key — Chave do seletor no mapa DOM_SELECTORS
 * @param context — Elemento pai para scoping (default: document)
 * @returns O elemento encontrado ou null
 */
export function queryDom<T extends Element = Element>(
  key: DomSelectorKey,
  context: ParentNode = document,
): T | null {
  const entry = DOM_SELECTORS[key];

  // Tentativa 1: Seletor primário
  let element = context.querySelector<T>(entry.primary);
  if (element) return element;

  // Tentativa 2: Seletor fallback
  element = context.querySelector<T>(entry.fallback);
  if (element) {
    console.warn(
      `[ImoWeb] Seletor primário falhou para "${key}". Fallback utilizado.`,
      `\n  Primário: ${entry.primary}`,
      `\n  Fallback: ${entry.fallback}`,
    );
    return element;
  }

  // Ambos falharam: log silencioso para a API
  reportBrokenSelector(key, entry);
  return null;
}

/**
 * Versão do queryDom que retorna todos os elementos encontrados.
 */
export function queryDomAll<T extends Element = Element>(
  key: DomSelectorKey,
  context: ParentNode = document,
): T[] {
  const entry = DOM_SELECTORS[key];

  let elements = Array.from(context.querySelectorAll<T>(entry.primary));
  if (elements.length > 0) return elements;

  elements = Array.from(context.querySelectorAll<T>(entry.fallback));
  if (elements.length > 0) {
    console.warn(
      `[ImoWeb] Seletores primários falharam para "${key}". Fallback utilizado (${elements.length} elementos).`,
    );
    return elements;
  }

  reportBrokenSelector(key, entry);
  return [];
}

/**
 * Aguarda até que um elemento DOM apareça. Útil para elementos carregados
 * assincronamente pelo WhatsApp Web.
 *
 * @param key — Chave do seletor
 * @param timeoutMs — Timeout em milissegundos (default: 10s)
 * @param intervalMs — Intervalo de polling (default: 500ms)
 */
export function waitForElement<T extends Element = Element>(
  key: DomSelectorKey,
  timeoutMs = 10000,
  intervalMs = 500,
): Promise<T | null> {
  return new Promise((resolve) => {
    // Tentativa imediata
    const immediate = queryDom<T>(key);
    if (immediate) {
      resolve(immediate);
      return;
    }

    const startTime = Date.now();
    const interval = setInterval(() => {
      const element = queryDom<T>(key);
      if (element) {
        clearInterval(interval);
        resolve(element);
        return;
      }
      if (Date.now() - startTime >= timeoutMs) {
        clearInterval(interval);
        console.error(`[ImoWeb] Timeout aguardando elemento "${key}" (${timeoutMs}ms)`);
        resolve(null);
      }
    }, intervalMs);
  });
}

/**
 * Reporta seletor quebrado para a API de monitoramento.
 * Silencioso — nunca lança exceção.
 */
function reportBrokenSelector(key: DomSelectorKey, entry: DomSelectorEntry): void {
  console.error(
    `[ImoWeb] ⚠️ Seletor QUEBRADO: "${key}"`,
    `\n  Descrição: ${entry.description}`,
    `\n  Primário: ${entry.primary}`,
    `\n  Fallback: ${entry.fallback}`,
    `\n  → Reportando para a API...`,
  );

  // Envia relatório silenciosamente (fire-and-forget)
  try {
    fetch(SELECTOR_REPORT_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        selectorKey: key,
        primary: entry.primary,
        fallback: entry.fallback,
        description: entry.description,
        userAgent: navigator.userAgent,
        timestamp: new Date().toISOString(),
        currentUrl: window.location.href,
      }),
    }).catch(() => {
      // Silencioso — não queremos crashar a extensão
    });
  } catch {
    // Silencioso
  }
}
