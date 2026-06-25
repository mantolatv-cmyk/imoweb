// =============================================================================
// ImoWeb — Chrome Messaging System
// Comunicação tipada entre Content Script ↔ Service Worker ↔ Popup
// =============================================================================

// ─── Discriminated Union de mensagens ──────────────────────────────────────

/** Mensagens enviadas pelo Content Script ao Background */
export type ContentToBackgroundMessage =
  | { type: 'SYNC_LEADS'; payload: { leads: { whatsappId: string; name: string; phone: string }[] } }
  | { type: 'GET_LEADS' }
  | { type: 'UPDATE_LEAD_STAGE'; payload: { leadId: string; stage: string } }
  | { type: 'GET_PROPERTIES' }
  | { type: 'QUALIFY_LEAD'; payload: { leadId: string; messages: string[] } }
  | { type: 'GET_AUTH_STATUS' }
  | { type: 'REPORT_BROKEN_SELECTOR'; payload: { key: string; details: unknown } };

/** Mensagens enviadas pelo Popup ao Background */
export type PopupToBackgroundMessage =
  | { type: 'LOGIN'; payload: { email: string; password: string } }
  | { type: 'LOGOUT' }
  | { type: 'GET_AUTH_STATUS' }
  | { type: 'GET_SUBSCRIPTION_STATUS' };

/** Mensagens enviadas pelo Background ao Content Script */
export type BackgroundToContentMessage =
  | { type: 'LEADS_UPDATED'; payload: { leads: unknown[] } }
  | { type: 'AUTH_STATUS_CHANGED'; payload: { isAuthenticated: boolean } }
  | { type: 'PROPERTIES_UPDATED'; payload: { properties: unknown[] } };

/** Union geral de todas as mensagens */
export type ChromeMessage = ContentToBackgroundMessage | PopupToBackgroundMessage;

// ─── Helpers tipados ──────────────────────────────────────────────────────

/**
 * Envia uma mensagem para o background service worker e aguarda resposta.
 * Tipagem forte garante que apenas mensagens válidas sejam enviadas.
 */
export function sendToBackground<T = unknown>(message: ChromeMessage): Promise<T> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message));
        return;
      }
      resolve(response as T);
    });
  });
}

/**
 * Envia uma mensagem para a tab ativa (content script).
 * Usado pelo background ou popup para comunicar com o content script.
 */
export async function sendToContentScript<T = unknown>(
  message: BackgroundToContentMessage,
  tabId?: number,
): Promise<T | null> {
  try {
    const targetTabId = tabId ?? (await getWhatsAppTabId());
    if (!targetTabId) return null;

    return new Promise((resolve) => {
      chrome.tabs.sendMessage(targetTabId, message, (response) => {
        if (chrome.runtime.lastError) {
          console.warn('[ImoWeb] Erro ao enviar para content script:', chrome.runtime.lastError.message);
          resolve(null);
          return;
        }
        resolve(response as T);
      });
    });
  } catch {
    return null;
  }
}

/**
 * Encontra o ID da tab do WhatsApp Web.
 */
async function getWhatsAppTabId(): Promise<number | null> {
  const tabs = await chrome.tabs.query({ url: 'https://web.whatsapp.com/*' });
  return tabs[0]?.id ?? null;
}

/**
 * Registra um listener para mensagens recebidas.
 * Retorna uma função para remover o listener.
 */
export function onMessage(
  handler: (
    message: ChromeMessage,
    sender: chrome.runtime.MessageSender,
    sendResponse: (response: unknown) => void,
  ) => boolean | void,
): () => void {
  chrome.runtime.onMessage.addListener(handler);
  return () => chrome.runtime.onMessage.removeListener(handler);
}
