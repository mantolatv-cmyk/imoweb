// =============================================================================
// ImoWeb — Reminders Module: Service
// =============================================================================

import type { PrismaClient } from '@prisma/client';
import type { CreateReminderInput } from './reminders.schema.js';
import { NotFoundError } from '../../utils/errors.js';

export class RemindersService {
  constructor(private prisma: PrismaClient) {}

  async findAll(userId: string) {
    return this.prisma.reminder.findMany({
      where: { userId },
      include: { lead: true },
      orderBy: { scheduledTo: 'asc' },
    });
  }

  async findPending(userId: string) {
    return this.prisma.reminder.findMany({
      where: {
        userId,
        triggered: false,
        scheduledTo: { gte: new Date() },
      },
      include: { lead: true },
      orderBy: { scheduledTo: 'asc' },
    });
  }

  async create(userId: string, data: CreateReminderInput) {
    return this.prisma.reminder.create({
      data: {
        title: data.title,
        scheduledTo: new Date(data.scheduledTo),
        leadId: data.leadId,
        userId,
      },
      include: { lead: true },
    });
  }

  async markTriggered(id: string) {
    return this.prisma.reminder.update({
      where: { id },
      data: { triggered: true },
    });
  }

  async delete(id: string, userId: string) {
    const reminder = await this.prisma.reminder.findFirst({
      where: { id, userId },
    });
    if (!reminder) throw new NotFoundError('Lembrete');
    return this.prisma.reminder.delete({ where: { id } });
  }
}
