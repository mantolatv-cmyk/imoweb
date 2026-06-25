// =============================================================================
// ImoWeb — DOM Observer
// Monitora quando o DOM do WhatsApp Web está pronto e re-injeta componentes
// quando necessário (ex: navegação interna do WhatsApp).
// =============================================================================

import { queryDom, waitForElement, type DomSelectorKey } from './domSelectors';

type DomReadyCallback = () => void;
type ElementChangeCallback = (element: Element | null) => void;

/**
 * Observa o DOM do WhatsApp Web e executa callbacks quando elementos-chave
 * aparecem ou mudam. Usa MutationObserver para eficiência.
 */
export class WhatsAppDomObserver {
  private observer: MutationObserver | null = null;
  private onReadyCallbacks: DomReadyCallback[] = [];
  private elementWatchers: Map<DomSelectorKey, ElementChangeCallback[]> = new Map();
  private isReady = false;

  /**
   * Inicia a observação do DOM.
   * Aguarda o container principal do WhatsApp e então dispara os callbacks.
   */
  async start(): Promise<void> {
    console.log('[ImoWeb] 🔍 Iniciando observação do DOM do WhatsApp Web...');

    // Aguardar o app container estar disponível
    const appContainer = await waitForElement('appContainer', 15000, 1000);
    if (!appContainer) {
      console.error('[ImoWeb] ❌ Container do WhatsApp não encontrado. A extensão não será carregada.');
      return;
    }

    // Aguardar a lista de chats (indica que o WhatsApp carregou completamente)
    const chatList = await waitForElement('chatListPanel', 30000, 1000);
    if (!chatList) {
      console.error('[ImoWeb] ❌ Lista de chats não encontrada. O WhatsApp pode não ter carregado completamente.');
      return;
    }

    console.log('[ImoWeb] ✅ WhatsApp Web carregado. Iniciando injeção dos componentes...');
    this.isReady = true;
    this.notifyReady();

    // Iniciar MutationObserver para detectar mudanças na conversa ativa
    this.startMutationObserver(appContainer);
  }

  /**
   * Registra um callback para quando o DOM do WhatsApp estiver pronto.
   * Se já estiver pronto, o callback é executado imediatamente.
   */
  onReady(callback: DomReadyCallback): void {
    if (this.isReady) {
      callback();
    } else {
      this.onReadyCallbacks.push(callback);
    }
  }

  /**
   * Observa mudanças em um elemento específico do DOM.
   * Útil para detectar quando o usuário abre uma conversa diferente.
   */
  watchElement(key: DomSelectorKey, callback: ElementChangeCallback): void {
    const watchers = this.elementWatchers.get(key) || [];
    watchers.push(callback);
    this.elementWatchers.set(key, watchers);
  }

  /**
   * Para a observação e limpa todos os listeners.
   */
  destroy(): void {
    this.observer?.disconnect();
    this.observer = null;
    this.onReadyCallbacks = [];
    this.elementWatchers.clear();
    this.isReady = false;
    console.log('[ImoWeb] 🛑 DOM Observer destruído.');
  }

  // ─── Private ────────────────────────────────────────────────────────────

  private notifyReady(): void {
    this.onReadyCallbacks.forEach((cb) => {
      try {
        cb();
      } catch (error) {
        console.error('[ImoWeb] Erro no callback onReady:', error);
      }
    });
  }

  private startMutationObserver(container: Element): void {
    this.observer = new MutationObserver((mutations) => {
      // Verificar se houve mudanças significativas (ex: troca de conversa)
      for (const mutation of mutations) {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          this.checkElementWatchers();
        }
      }
    });

    this.observer.observe(container, {
      childList: true,
      subtree: true,
    });
  }

  private checkElementWatchers(): void {
    this.elementWatchers.forEach((callbacks, key) => {
      const element = queryDom(key);
      callbacks.forEach((cb) => {
        try {
          cb(element);
        } catch (error) {
          console.error(`[ImoWeb] Erro no watcher para "${key}":`, error);
        }
      });
    });
  }
}

/** Singleton global do observer */
export const domObserver = new WhatsAppDomObserver();
