// =============================================================================
// ImoWeb — Properties Module: Routes
// =============================================================================

import type { FastifyInstance } from 'fastify';
import { PropertiesController } from './properties.controller.js';
import { PropertiesService } from './properties.service.js';
import { authGuard } from '../../middleware/authGuard.js';

export async function propertiesRoutes(fastify: FastifyInstance): Promise<void> {
  const service = new PropertiesService(fastify.prisma);
  const controller = new PropertiesController(service);

  fastify.addHook('preHandler', authGuard);

  fastify.get('/', controller.getAll);
  fastify.get('/:id', controller.getById);
  fastify.post('/', controller.create);
  fastify.put('/:id', controller.update);
  fastify.delete('/:id', controller.delete);
}
