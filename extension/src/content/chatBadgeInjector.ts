// =============================================================================
// ImoWeb — Chat Badge Injector
// Injeta badges coloridos na lista de chats do WhatsApp para identificar
// em qual etapa do funil imobiliário cada lead se encontra.
// =============================================================================

import { queryDomAll, queryDom } from './domSelectors';
import { KanbanStage, KANBAN_STAGE_CONFIG, type Lead } from '../shared/types';

/** Atributo data para marcar elementos já processados */
const BADGE_ATTR = 'data-imoweb-badge';

/**
 * Injeta ou atualiza badges visuais nos chats da lista lateral do WhatsApp.
 * Cada badge mostra a etapa do funil em que o lead correspondente se encontra.
 *
 * @param leads — Lista de leads do usuário (com whatsappId e currentStage)
 */
export function injectChatBadges(leads: Lead[]): void {
  // Mapear leads por nome/telefone para busca rápida
  const leadMap = new Map<string, Lead>();
  leads.forEach((lead) => {
    leadMap.set(lead.name.toLowerCase(), lead);
    if (lead.phone) {
      leadMap.set(lead.phone, lead);
    }
  });

  // Encontrar todos os itens de chat na lista lateral
  const chatItems = queryDomAll('chatListItem');
  if (chatItems.length === 0) return;

  chatItems.forEach((chatItem) => {
    const titleElement = queryDom('chatListItemTitle', chatItem);
    if (!titleElement) return;

    const chatName = titleElement.getAttribute('title')?.toLowerCase();
    if (!chatName) return;

    // Verificar se este chat corresponde a algum lead
    const lead = leadMap.get(chatName);
    if (!lead) {
      // Remover badge se existir (lead pode ter sido removido)
      removeBadge(chatItem);
      return;
    }

    // Injetar ou atualizar o badge
    upsertBadge(chatItem, lead.currentStage);
  });
}

/**
 * Cria ou atualiza um badge visual em um item da lista de chats.
 */
function upsertBadge(chatItem: Element, stage: KanbanStage): void {
  const config = KANBAN_STAGE_CONFIG[stage];
  if (!config) return;

  // Verificar se já tem um badge
  let badge = chatItem.querySelector(`[${BADGE_ATTR}]`) as HTMLElement | null;

  if (badge) {
    // Atualizar badge existente
    badge.textContent = config.label;
    badge.style.backgroundColor = config.bgColor;
    badge.style.color = config.color;
    badge.setAttribute(BADGE_ATTR, stage);
    return;
  }

  // Criar novo badge
  badge = document.createElement('span');
  badge.className = 'imw-chat-badge';
  badge.textContent = config.label;
  badge.setAttribute(BADGE_ATTR, stage);
  badge.style.cssText = `
    background-color: ${config.bgColor};
    color: ${config.color};
    border: 1px solid ${config.color}20;
    margin-left: 6px;
    flex-shrink: 0;
  `;

  // Inserir o badge ao lado do título do chat
  const titleContainer = chatItem.querySelector('[data-testid="cell-frame-title"]')
    || chatItem.querySelector('span[title]')?.parentElement;

  if (titleContainer) {
    titleContainer.appendChild(badge);
  }
}

/**
 * Remove um badge de um item da lista de chats.
 */
function removeBadge(chatItem: Element): void {
  const badge = chatItem.querySelector(`[${BADGE_ATTR}]`);
  if (badge) {
    badge.remove();
  }
}

/**
 * Remove todos os badges injetados na lista de chats.
 * Útil para limpeza ao deslogar ou ao destruir a extensão.
 */
export function removeAllBadges(): void {
  document.querySelectorAll(`[${BADGE_ATTR}]`).forEach((badge) => badge.remove());
}
