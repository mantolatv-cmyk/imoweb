// =============================================================================
// ImoWeb — Reminders Module: Schema
// =============================================================================

import { z } from 'zod';

export const createReminderSchema = z.object({
  leadId: z.string().min(1, 'leadId é obrigatório'),
  title: z.string().min(1, 'Título é obrigatório'),
  scheduledTo: z.string().datetime('Data/hora inválida (use formato ISO 8601)'),
});

export type CreateReminderInput = z.infer<typeof createReminderSchema>;
