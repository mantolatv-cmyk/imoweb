// =============================================================================
// ImoWeb — Properties Module: Service
// =============================================================================

import type { PrismaClient, PropertyType } from '@prisma/client';
import type { CreatePropertyInput, UpdatePropertyInput } from './properties.schema.js';
import { NotFoundError } from '../../utils/errors.js';

export class PropertiesService {
  constructor(private prisma: PrismaClient) {}

  async findAll(userId: string) {
    return this.prisma.property.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, userId: string) {
    const property = await this.prisma.property.findFirst({
      where: { id, userId },
    });
    if (!property) throw new NotFoundError('Imóvel');
    return property;
  }

  async create(userId: string, data: CreatePropertyInput) {
    return this.prisma.property.create({
      data: {
        ...data,
        type: data.type as PropertyType,
        userId,
      },
    });
  }

  async update(id: string, userId: string, data: UpdatePropertyInput) {
    await this.findById(id, userId);
    return this.prisma.property.update({
      where: { id },
      data: {
        ...data,
        type: data.type as PropertyType | undefined,
      },
    });
  }

  async delete(id: string, userId: string) {
    await this.findById(id, userId);
    return this.prisma.property.delete({ where: { id } });
  }
}
