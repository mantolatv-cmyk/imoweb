// =============================================================================
// ImoWeb — AI Module: Controller
// =============================================================================

import type { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { AIService } from './ai.service.js';

const qualifySchema = z.object({
  leadId: z.string().min(1, 'leadId é obrigatório'),
  messages: z.array(z.string()).min(1, 'Pelo menos uma mensagem é necessária'),
});

export class AIController {
  constructor(private aiService: AIService) {}

  /**
   * POST /ai/qualify
   * Recebe o histórico de mensagens e retorna a qualificação do lead.
   */
  qualify = async (request: FastifyRequest, reply: FastifyReply) => {
    const parsed = qualifySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
    }

    try {
      const result = await this.aiService.qualifyLead(
        parsed.data.leadId,
        request.currentUser!.userId,
        parsed.data.messages,
      );

      return reply.send({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error('[ImoWeb AI] Erro na qualificação:', error);
      return reply.status(500).send({
        success: false,
        error: 'Erro ao processar qualificação com IA. Tente novamente.',
      });
    }
  };
}
