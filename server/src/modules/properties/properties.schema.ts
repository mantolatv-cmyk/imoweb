// =============================================================================
// ImoWeb — Properties Module: Schema
// =============================================================================

import { z } from 'zod';

export const createPropertySchema = z.object({
  title: z.string().min(1, 'Título é obrigatório'),
  code: z.string().min(1, 'Código é obrigatório'),
  price: z.number().positive('Preço deve ser positivo'),
  type: z.enum(['VENDA', 'LOCACAO']).default('VENDA'),
  address: z.string().min(1, 'Endereço é obrigatório'),
  bedrooms: z.number().int().min(0).default(0),
  bathrooms: z.number().int().min(0).default(0),
  area: z.number().positive().optional(),
  imageUrls: z.array(z.string().url()).default([]),
  pdfUrl: z.string().url().optional(),
});

export const updatePropertySchema = createPropertySchema.partial();

export type CreatePropertyInput = z.infer<typeof createPropertySchema>;
export type UpdatePropertyInput = z.infer<typeof updatePropertySchema>;
