// =============================================================================
// ImoWeb — Tipos Compartilhados
// Usados tanto no content script quanto no popup e background service worker.
// =============================================================================

/** Etapas do funil de vendas imobiliário (Kanban) */
export enum KanbanStage {
  LEAD_RECEBIDO = 'LEAD_RECEBIDO',
  PRIMEIRO_CONTATO = 'PRIMEIRO_CONTATO',
  VISITA_AGENDADA = 'VISITA_AGENDADA',
  PROPOSTA_ENVIADA = 'PROPOSTA_ENVIADA',
  ANALISE_CREDITO = 'ANALISE_CREDITO',
  CONTRATO_FECHAMENTO = 'CONTRATO_FECHAMENTO',
  POS_VENDA = 'POS_VENDA',
}

/** Labels e cores de cada etapa do Kanban */
export const KANBAN_STAGE_CONFIG: Record<KanbanStage, { label: string; color: string; bgColor: string }> = {
  [KanbanStage.LEAD_RECEBIDO]: { label: 'Lead Recebido', color: '#8B5CF6', bgColor: '#EDE9FE' },
  [KanbanStage.PRIMEIRO_CONTATO]: { label: 'Primeiro Contato', color: '#3B82F6', bgColor: '#DBEAFE' },
  [KanbanStage.VISITA_AGENDADA]: { label: 'Visita Agendada', color: '#F59E0B', bgColor: '#FEF3C7' },
  [KanbanStage.PROPOSTA_ENVIADA]: { label: 'Proposta Enviada', color: '#F97316', bgColor: '#FFEDD5' },
  [KanbanStage.ANALISE_CREDITO]: { label: 'Análise de Crédito', color: '#EF4444', bgColor: '#FEE2E2' },
  [KanbanStage.CONTRATO_FECHAMENTO]: { label: 'Contrato/Fechamento', color: '#10B981', bgColor: '#D1FAE5' },
  [KanbanStage.POS_VENDA]: { label: 'Pós-Venda', color: '#06B6D4', bgColor: '#CFFAFE' },
};

/** Tipo de imóvel */
export enum PropertyType {
  VENDA = 'VENDA',
  LOCACAO = 'LOCACAO',
}

/** Role do usuário */
export enum UserRole {
  CORRETOR = 'CORRETOR',
  ADMIN_IMOBILIARIA = 'ADMIN_IMOBILIARIA',
}

/** Status da assinatura */
export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  TRIALING = 'TRIALING',
  PAST_DUE = 'PAST_DUE',
  CANCELLED = 'CANCELLED',
  INACTIVE = 'INACTIVE',
}

// ─── Interfaces de dados ────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  subscriptionStatus: SubscriptionStatus;
  createdAt: string;
}

export interface Lead {
  id: string;
  whatsappId: string;
  name: string;
  phone: string;
  currentStage: KanbanStage;
  userId: string;
  propertyInterestId?: string;
  notes: string;
  budget?: string;
  region?: string;
  propertyType?: string;
  purchaseReadiness?: string;
  createdAt: string;
}

export interface Property {
  id: string;
  title: string;
  code: string;
  price: number;
  type: PropertyType;
  address: string;
  bedrooms: number;
  bathrooms: number;
  area?: number;
  imageUrls: string[];
  pdfUrl?: string;
  userId: string;
  createdAt: string;
}

export interface Reminder {
  id: string;
  leadId: string;
  title: string;
  scheduledTo: string;
  triggered: boolean;
  createdAt: string;
}

/** Resultado da qualificação de lead por IA */
export interface AIQualificationResult {
  budget: string | null;
  region: string | null;
  propertyType: string | null;
  purchaseReadiness: 'ALTO' | 'MEDIO' | 'BAIXO' | 'INDEFINIDO';
  summary: string;
}

// ─── Resposta padrão da API ────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AuthTokenPayload {
  userId: string;
  email: string;
  role: UserRole;
}

export interface LoginResponse {
  token: string;
  user: User;
}
