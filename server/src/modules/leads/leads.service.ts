// =============================================================================
// ImoWeb — Leads Module: Service
// Lógica de negócio para gerenciamento de leads.
// =============================================================================

import type { PrismaClient, KanbanStage } from '@prisma/client';
import type { CreateLeadInput, UpdateLeadInput } from './leads.schema.js';
import { NotFoundError } from '../../utils/errors.js';

export class LeadsService {
  constructor(private prisma: PrismaClient) {}

  async findAll(userId: string) {
    return this.prisma.lead.findMany({
      where: { userId },
      include: { propertyInterest: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, userId: string) {
    const lead = await this.prisma.lead.findFirst({
      where: { id, userId },
      include: { propertyInterest: true, reminders: true },
    });
    if (!lead) throw new NotFoundError('Lead');
    return lead;
  }

  async create(userId: string, data: CreateLeadInput) {
    return this.prisma.lead.upsert({
      where: {
        whatsappId_userId: {
          whatsappId: data.whatsappId,
          userId,
        },
      },
      update: {
        name: data.name,
        phone: data.phone,
      },
      create: {
        ...data,
        userId,
        currentStage: (data.currentStage || 'LEAD_RECEBIDO') as KanbanStage,
      },
    });
  }

  async update(id: string, userId: string, data: UpdateLeadInput) {
    await this.findById(id, userId); // Garante que o lead pertence ao usuário
    return this.prisma.lead.update({
      where: { id },
      data: {
        ...data,
        currentStage: data.currentStage as KanbanStage | undefined,
      },
    });
  }

  async updateStage(id: string, userId: string, stage: KanbanStage) {
    await this.findById(id, userId);
    return this.prisma.lead.update({
      where: { id },
      data: { currentStage: stage },
    });
  }

  async delete(id: string, userId: string) {
    await this.findById(id, userId);
    return this.prisma.lead.delete({ where: { id } });
  }
}
