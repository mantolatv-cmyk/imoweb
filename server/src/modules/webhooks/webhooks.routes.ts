// =============================================================================
// ImoWeb — Webhooks Module: Routes
// Endpoints para receber webhooks do Stripe e portais imobiliários.
// =============================================================================

import type { FastifyInstance } from 'fastify';
import { StripeWebhookController } from './stripe.controller.js';
import { PortaisWebhookController } from './portais.controller.js';

export async function webhooksRoutes(fastify: FastifyInstance): Promise<void> {
  const stripeController = new StripeWebhookController(fastify.prisma);
  const portaisController = new PortaisWebhookController(fastify.prisma);

  // POST /webhooks/stripe — Webhook do Stripe (assinatura)
  fastify.post('/stripe', {
    config: {
      // Stripe requer o body raw para verificação de assinatura
      rawBody: true,
    },
  }, stripeController.handle);

  // POST /webhooks/portais — Webhook de portais imobiliários (Zap Imóveis, VivaReal)
  fastify.post('/portais', portaisController.handle);
}
