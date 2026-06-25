// =============================================================================
// ImoWeb — Properties Module: Controller
// =============================================================================

import type { FastifyRequest, FastifyReply } from 'fastify';
import { PropertiesService } from './properties.service.js';
import { createPropertySchema, updatePropertySchema } from './properties.schema.js';
import { AppError } from '../../utils/errors.js';

export class PropertiesController {
  constructor(private service: PropertiesService) {}

  getAll = async (request: FastifyRequest, reply: FastifyReply) => {
    const properties = await this.service.findAll(request.currentUser!.userId);
    return reply.send({ success: true, data: properties });
  };

  getById = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) => {
    try {
      const property = await this.service.findById(request.params.id, request.currentUser!.userId);
      return reply.send({ success: true, data: property });
    } catch (error) {
      if (error instanceof AppError) {
        return reply.status(error.statusCode).send({ success: false, error: error.message });
      }
      throw error;
    }
  };

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const parsed = createPropertySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
    }

    const property = await this.service.create(request.currentUser!.userId, parsed.data);
    return reply.status(201).send({ success: true, data: property });
  };

  update = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) => {
    const parsed = updatePropertySchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
    }

    try {
      const property = await this.service.update(
        request.params.id,
        request.currentUser!.userId,
        parsed.data,
      );
      return reply.send({ success: true, data: property });
    } catch (error) {
      if (error instanceof AppError) {
        return reply.status(error.statusCode).send({ success: false, error: error.message });
      }
      throw error;
    }
  };

  delete = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) => {
    try {
      await this.service.delete(request.params.id, request.currentUser!.userId);
      return reply.send({ success: true, message: 'Imóvel removido com sucesso.' });
    } catch (error) {
      if (error instanceof AppError) {
        return reply.status(error.statusCode).send({ success: false, error: error.message });
      }
      throw error;
    }
  };
}
