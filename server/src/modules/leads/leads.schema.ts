// =============================================================================
// ImoWeb — Leads Module: Schema
// =============================================================================

import { z } from 'zod';

export const createLeadSchema = z.object({
  whatsappId: z.string().min(1),
  name: z.string().min(1),
  phone: z.string().min(1),
  currentStage: z.enum([
    'LEAD_RECEBIDO', 'PRIMEIRO_CONTATO', 'VISITA_AGENDADA',
    'PROPOSTA_ENVIADA', 'ANALISE_CREDITO', 'CONTRATO_FECHAMENTO', 'POS_VENDA',
  ]).default('LEAD_RECEBIDO'),
  notes: z.string().default(''),
  propertyInterestId: z.string().optional(),
});

export const updateLeadSchema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().min(1).optional(),
  currentStage: z.enum([
    'LEAD_RECEBIDO', 'PRIMEIRO_CONTATO', 'VISITA_AGENDADA',
    'PROPOSTA_ENVIADA', 'ANALISE_CREDITO', 'CONTRATO_FECHAMENTO', 'POS_VENDA',
  ]).optional(),
  notes: z.string().optional(),
  propertyInterestId: z.string().nullable().optional(),
  budget: z.string().nullable().optional(),
  region: z.string().nullable().optional(),
  propertyType: z.string().nullable().optional(),
  purchaseReadiness: z.string().nullable().optional(),
});

export const updateStageSchema = z.object({
  currentStage: z.enum([
    'LEAD_RECEBIDO', 'PRIMEIRO_CONTATO', 'VISITA_AGENDADA',
    'PROPOSTA_ENVIADA', 'ANALISE_CREDITO', 'CONTRATO_FECHAMENTO', 'POS_VENDA',
  ]),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;
export type UpdateStageInput = z.infer<typeof updateStageSchema>;
