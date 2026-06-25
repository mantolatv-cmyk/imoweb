// =============================================================================
// ImoWeb — AI Module: Routes
// =============================================================================

import type { FastifyInstance } from 'fastify';
import { AIController } from './ai.controller.js';
import { AIService } from './ai.service.js';
import { authGuard } from '../../middleware/authGuard.js';

export async function aiRoutes(fastify: FastifyInstance): Promise<void> {
  const service = new AIService(fastify.prisma);
  const controller = new AIController(service);

  fastify.addHook('preHandler', authGuard);

  // POST /ai/qualify — Qualificação de lead por IA
  fastify.post('/qualify', controller.qualify);
}
