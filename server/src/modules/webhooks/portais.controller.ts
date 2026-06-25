// =============================================================================
// ImoWeb — Portais Imobiliários Webhook Controller
// Recebe leads via webhook de portais como Zap Imóveis e VivaReal.
// Cria automaticamente o lead no banco para o corretor.
// =============================================================================

import type { FastifyRequest, FastifyReply } from 'fastify';
import type { PrismaClient } from '@prisma/client';
import { z } from 'zod';

/**
 * Schema genérico para leads de portais imobiliários.
 * Cada portal pode enviar dados em formatos diferentes,
 * então usamos um schema flexível.
 */
const portalLeadSchema = z.object({
  // Identificação do corretor que vai receber o lead
  userId: z.string().optional(),
  userEmail: z.string().email().optional(),

  // Dados do lead
  name: z.string().min(1),
  phone: z.string().min(1),
  email: z.string().email().optional(),
  message: z.string().optional(),

  // Imóvel de interesse
  propertyCode: z.string().optional(),

  // Metadados do portal
  source: z.string().default('portal'), // Ex: "zapimoveis", "vivareal", "olx"
});

export class PortaisWebhookController {
  constructor(private prisma: PrismaClient) {}

  handle = async (request: FastifyRequest, reply: FastifyReply) => {
    const parsed = portalLeadSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: 'Dados do lead inválidos: ' + parsed.error.errors.map((e) => e.message).join(', '),
      });
    }

    const data = parsed.data;

    try {
      // Encontrar o corretor (por userId ou email)
      let user;
      if (data.userId) {
        user = await this.prisma.user.findUnique({ where: { id: data.userId } });
      } else if (data.userEmail) {
        user = await this.prisma.user.findUnique({ where: { email: data.userEmail } });
      }

      if (!user) {
        return reply.status(404).send({
          success: false,
          error: 'Corretor não encontrado.',
        });
      }

      // Encontrar o imóvel de interesse (se o código foi informado)
      let propertyId: string | undefined;
      if (data.propertyCode) {
        const property = await this.prisma.property.findFirst({
          where: { code: data.propertyCode, userId: user.id },
        });
        if (property) {
          propertyId = property.id;
        }
      }

      // Criar ou atualizar o lead
      const lead = await this.prisma.lead.upsert({
        where: {
          whatsappId_userId: {
            whatsappId: `portal_${data.phone}`,
            userId: user.id,
          },
        },
        update: {
          name: data.name,
          notes: data.message
            ? `[${data.source.toUpperCase()}] ${data.message}`
            : undefined,
        },
        create: {
          whatsappId: `portal_${data.phone}`,
          name: data.name,
          phone: data.phone,
          currentStage: 'LEAD_RECEBIDO',
          notes: data.message
            ? `[${data.source.toUpperCase()}] ${data.message}`
            : `Lead recebido via ${data.source}`,
          userId: user.id,
          propertyInterestId: propertyId,
        },
      });

      console.log(
        `[ImoWeb Portais] Lead recebido de ${data.source}: ${data.name} (${data.phone}) → Corretor: ${user.name}`,
      );

      return reply.status(201).send({
        success: true,
        data: { leadId: lead.id },
        message: 'Lead recebido e criado com sucesso.',
      });
    } catch (error) {
      console.error('[ImoWeb Portais] Erro ao processar lead:', error);
      return reply.status(500).send({
        success: false,
        error: 'Erro ao processar lead do portal.',
      });
    }
  };
}
