// =============================================================================
// ImoWeb — Chrome Storage Wrapper Tipado
// Abstração sobre chrome.storage.local com tipos seguros.
// =============================================================================

import type { Lead, Property, User } from './types';

/** Estrutura dos dados armazenados localmente pela extensão */
interface StorageSchema {
  /** JWT token de autenticação */
  authToken: string | null;
  /** Dados do usuário logado */
  currentUser: User | null;
  /** Cache local de leads (para acesso offline) */
  leadsCache: Lead[];
  /** Cache local de imóveis */
  propertiesCache: Property[];
  /** Se a sidebar está expandida ou colapsada */
  sidebarExpanded: boolean;
  /** Aba ativa na sidebar: kanban, catalog, lead */
  sidebarActiveTab: 'kanban' | 'catalog' | 'lead';
  /** Timestamp da última sincronização com a API */
  lastSyncTimestamp: number | null;
}

/** Valores padrão para cada chave do storage */
const DEFAULTS: StorageSchema = {
  authToken: null,
  currentUser: null,
  leadsCache: [],
  propertiesCache: [],
  sidebarExpanded: true,
  sidebarActiveTab: 'kanban',
  lastSyncTimestamp: null,
};

/**
 * Gerenciador de storage tipado.
 * Todos os acessos ao chrome.storage.local devem passar por aqui.
 */
class StorageManager {
  /**
   * Lê um valor do storage.
   */
  async get<K extends keyof StorageSchema>(key: K): Promise<StorageSchema[K]> {
    return new Promise((resolve) => {
      chrome.storage.local.get(key, (result) => {
        const value = result[key] as StorageSchema[K] | undefined;
        resolve(value !== undefined ? value : DEFAULTS[key]);
      });
    });
  }

  /**
   * Escreve um valor no storage.
   */
  async set<K extends keyof StorageSchema>(key: K, value: StorageSchema[K]): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [key]: value }, resolve);
    });
  }

  /**
   * Remove um valor do storage.
   */
  async remove(key: keyof StorageSchema): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.remove(key, resolve);
    });
  }

  /**
   * Limpa todo o storage da extensão.
   */
  async clear(): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.clear(resolve);
    });
  }

  // ─── Atalhos de conveniência ─────────────────────────────────────────

  async getToken(): Promise<string | null> {
    return this.get('authToken');
  }

  async setToken(token: string): Promise<void> {
    await this.set('authToken', token);
  }

  async getUser(): Promise<User | null> {
    return this.get('currentUser');
  }

  async setUser(user: User): Promise<void> {
    await this.set('currentUser', user);
  }

  async isAuthenticated(): Promise<boolean> {
    const token = await this.getToken();
    return token !== null;
  }

  async logout(): Promise<void> {
    await this.set('authToken', null);
    await this.set('currentUser', null);
    await this.set('leadsCache', []);
    await this.set('propertiesCache', []);
    await this.set('lastSyncTimestamp', null);
  }

  /**
   * Observa mudanças no storage.
   * Retorna uma função para remover o listener.
   */
  onChange(
    callback: (changes: { [key: string]: chrome.storage.StorageChange }) => void,
  ): () => void {
    const listener = (
      changes: { [key: string]: chrome.storage.StorageChange },
      areaName: string,
    ) => {
      if (areaName === 'local') {
        callback(changes);
      }
    };
    chrome.storage.onChanged.addListener(listener);
    return () => chrome.storage.onChanged.removeListener(listener);
  }
}

/** Singleton do gerenciador de storage */
export const storageManager = new StorageManager();
