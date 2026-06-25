// =============================================================================
// ImoWeb — Leads Module: Controller
// =============================================================================

import type { FastifyRequest, FastifyReply } from 'fastify';
import { LeadsService } from './leads.service.js';
import { createLeadSchema, updateLeadSchema, updateStageSchema } from './leads.schema.js';
import { AppError } from '../../utils/errors.js';

export class LeadsController {
  constructor(private leadsService: LeadsService) {}

  getAll = async (request: FastifyRequest, reply: FastifyReply) => {
    const leads = await this.leadsService.findAll(request.currentUser!.userId);
    return reply.send({ success: true, data: leads });
  };

  getById = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) => {
    try {
      const lead = await this.leadsService.findById(
        request.params.id,
        request.currentUser!.userId,
      );
      return reply.send({ success: true, data: lead });
    } catch (error) {
      if (error instanceof AppError) {
        return reply.status(error.statusCode).send({ success: false, error: error.message });
      }
      throw error;
    }
  };

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const parsed = createLeadSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
    }

    const lead = await this.leadsService.create(request.currentUser!.userId, parsed.data);
    return reply.status(201).send({ success: true, data: lead });
  };

  update = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) => {
    const parsed = updateLeadSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
    }

    try {
      const lead = await this.leadsService.update(
        request.params.id,
        request.currentUser!.userId,
        parsed.data,
      );
      return reply.send({ success: true, data: lead });
    } catch (error) {
      if (error instanceof AppError) {
        return reply.status(error.statusCode).send({ success: false, error: error.message });
      }
      throw error;
    }
  };

  updateStage = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) => {
    const parsed = updateStageSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
    }

    try {
      const lead = await this.leadsService.updateStage(
        request.params.id,
        request.currentUser!.userId,
        parsed.data.currentStage as any,
      );
      return reply.send({ success: true, data: lead });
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
      await this.leadsService.delete(request.params.id, request.currentUser!.userId);
      return reply.send({ success: true, message: 'Lead removido com sucesso.' });
    } catch (error) {
      if (error instanceof AppError) {
        return reply.status(error.statusCode).send({ success: false, error: error.message });
      }
      throw error;
    }
  };
}
