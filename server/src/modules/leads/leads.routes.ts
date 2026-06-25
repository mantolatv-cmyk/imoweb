// =============================================================================
// ImoWeb — Leads Module: Routes
// =============================================================================

import type { FastifyInstance } from 'fastify';
import { LeadsController } from './leads.controller.js';
import { LeadsService } from './leads.service.js';
import { authGuard } from '../../middleware/authGuard.js';

export async function leadsRoutes(fastify: FastifyInstance): Promise<void> {
  const service = new LeadsService(fastify.prisma);
  const controller = new LeadsController(service);

  // Todas as rotas de leads requerem autenticação
  fastify.addHook('preHandler', authGuard);

  // GET /leads — Lista todos os leads do corretor
  fastify.get('/', controller.getAll);

  // GET /leads/:id — Detalhes de um lead
  fastify.get('/:id', controller.getById);

  // POST /leads — Criar novo lead
  fastify.post('/', controller.create);

  // PUT /leads/:id — Atualizar lead
  fastify.put('/:id', controller.update);

  // PATCH /leads/:id/stage — Mover lead no Kanban
  fastify.patch('/:id/stage', controller.updateStage);

  // DELETE /leads/:id — Remover lead
  fastify.delete('/:id', controller.delete);
}
