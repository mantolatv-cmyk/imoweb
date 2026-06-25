// =============================================================================
// ImoWeb — Background Service Worker
// Hub central de mensagens entre Content Script ↔ Popup ↔ API SaaS.
// Gerencia cache, sincronização e chamadas à API.
// =============================================================================

import { apiClient } from '../shared/api';
import { storageManager } from '../shared/storage';
import type { ChromeMessage } from '../shared/messaging';

// ─── Message Handler ──────────────────────────────────────────────────────

chrome.runtime.onMessage.addListener(
  (message: ChromeMessage, _sender, sendResponse) => {
    // Tratar mensagens assincronamente
    handleMessage(message)
      .then(sendResponse)
      .catch((error) => {
        console.error('[ImoWeb BG] Erro ao processar mensagem:', error);
        sendResponse({ success: false, error: error.message });
      });

    // Retornar true para indicar que a resposta será assíncrona
    return true;
  },
);

async function handleMessage(message: ChromeMessage): Promise<unknown> {
  switch (message.type) {
    // ─── Auth ────────────────────────────────────────────────────────
    case 'LOGIN': {
      const result = await apiClient.login(
        message.payload.email,
        message.payload.password,
      );
      if (result.success && result.data) {
        await storageManager.setToken(result.data.token);
        await storageManager.setUser(result.data.user);
      }
      return result;
    }

    case 'LOGOUT': {
      await storageManager.logout();
      return { success: true };
    }

    case 'GET_AUTH_STATUS': {
      const isAuthenticated = await storageManager.isAuthenticated();
      const user = await storageManager.getUser();
      return { success: true, data: { isAuthenticated, user } };
    }

    // ─── Leads ───────────────────────────────────────────────────────
    case 'GET_LEADS': {
      const result = await apiClient.getLeads();
      if (result.success && result.data) {
        // Atualizar cache local
        await storageManager.set('leadsCache', result.data);
        await storageManager.set('lastSyncTimestamp', Date.now());
      }
      return result;
    }

    case 'SYNC_LEADS': {
      // Sincronizar novos leads detectados pelo content script
      const { leads } = message.payload;
      const results = [];
      for (const lead of leads) {
        const result = await apiClient.createLead({
          whatsappId: lead.whatsappId,
          name: lead.name,
          phone: lead.phone,
        });
        results.push(result);
      }
      return { success: true, data: results };
    }

    case 'UPDATE_LEAD_STAGE': {
      const { leadId, stage } = message.payload;
      const result = await apiClient.updateLeadStage(leadId, stage);
      if (result.success) {
        // Atualizar cache local
        const cachedLeads = await storageManager.get('leadsCache');
        const updated = cachedLeads.map((l) =>
          l.id === leadId ? { ...l, currentStage: stage as any } : l,
        );
        await storageManager.set('leadsCache', updated);
      }
      return result;
    }

    // ─── Properties ──────────────────────────────────────────────────
    case 'GET_PROPERTIES': {
      const result = await apiClient.getProperties();
      if (result.success && result.data) {
        await storageManager.set('propertiesCache', result.data);
      }
      return result;
    }

    // ─── AI Qualification ────────────────────────────────────────────
    case 'QUALIFY_LEAD': {
      const { leadId, messages } = message.payload;
      const result = await apiClient.qualifyLead(leadId, messages);
      return result;
    }

    // ─── Subscription ────────────────────────────────────────────────
    case 'GET_SUBSCRIPTION_STATUS': {
      const user = await storageManager.getUser();
      return {
        success: true,
        data: {
          status: user?.subscriptionStatus || 'INACTIVE',
        },
      };
    }

    // ─── Broken Selector Report ──────────────────────────────────────
    case 'REPORT_BROKEN_SELECTOR': {
      // Fire-and-forget: reportar seletor quebrado para a API
      console.warn('[ImoWeb BG] Seletor quebrado reportado:', message.payload);
      return { success: true };
    }

    default: {
      console.warn('[ImoWeb BG] Mensagem desconhecida:', message);
      return { success: false, error: 'Tipo de mensagem desconhecido' };
    }
  }
}

// ─── Installation / Update ────────────────────────────────────────────────

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('[ImoWeb] ✅ Extensão instalada com sucesso!');
  } else if (details.reason === 'update') {
    console.log(`[ImoWeb] 🔄 Extensão atualizada para v${chrome.runtime.getManifest().version}`);
  }
});

// ─── Periodic Sync (Alarms) ──────────────────────────────────────────────

// Nota: Para sincronização periódica, pode-se usar chrome.alarms.
// Ex: Verificar lembretes a cada 5 minutos.
// chrome.alarms.create('check-reminders', { periodInMinutes: 5 });
// chrome.alarms.onAlarm.addListener((alarm) => { ... });
