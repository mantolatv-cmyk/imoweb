// =============================================================================
// ImoWeb — Reminders Module: Routes
// =============================================================================

import type { FastifyInstance } from 'fastify';
import { RemindersController } from './reminders.controller.js';
import { RemindersService } from './reminders.service.js';
import { authGuard } from '../../middleware/authGuard.js';

export async function remindersRoutes(fastify: FastifyInstance): Promise<void> {
  const service = new RemindersService(fastify.prisma);
  const controller = new RemindersController(service);

  fastify.addHook('preHandler', authGuard);

  fastify.get('/', controller.getAll);
  fastify.get('/pending', controller.getPending);
  fastify.post('/', controller.create);
  fastify.delete('/:id', controller.delete);
}
