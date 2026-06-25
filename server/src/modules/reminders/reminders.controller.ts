// =============================================================================
// ImoWeb — Reminders Module: Controller
// =============================================================================

import type { FastifyRequest, FastifyReply } from 'fastify';
import { RemindersService } from './reminders.service.js';
import { createReminderSchema } from './reminders.schema.js';
import { AppError } from '../../utils/errors.js';

export class RemindersController {
  constructor(private service: RemindersService) {}

  getAll = async (request: FastifyRequest, reply: FastifyReply) => {
    const reminders = await this.service.findAll(request.currentUser!.userId);
    return reply.send({ success: true, data: reminders });
  };

  getPending = async (request: FastifyRequest, reply: FastifyReply) => {
    const reminders = await this.service.findPending(request.currentUser!.userId);
    return reply.send({ success: true, data: reminders });
  };

  create = async (request: FastifyRequest, reply: FastifyReply) => {
    const parsed = createReminderSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
    }

    const reminder = await this.service.create(request.currentUser!.userId, parsed.data);
    return reply.status(201).send({ success: true, data: reminder });
  };

  delete = async (
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) => {
    try {
      await this.service.delete(request.params.id, request.currentUser!.userId);
      return reply.send({ success: true, message: 'Lembrete removido com sucesso.' });
    } catch (error) {
      if (error instanceof AppError) {
        return reply.status(error.statusCode).send({ success: false, error: error.message });
      }
      throw error;
    }
  };
}
