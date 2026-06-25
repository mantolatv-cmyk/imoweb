// =============================================================================
// ImoWeb — Stripe Webhook Controller
// Processa eventos de webhook do Stripe para controle de assinatura.
// =============================================================================

import type { FastifyRequest, FastifyReply } from 'fastify';
import type { PrismaClient } from '@prisma/client';
import Stripe from 'stripe';
import { env } from '../../config/env.js';

const stripe = new Stripe(env.STRIPE_SECRET_KEY);

export class StripeWebhookController {
  constructor(private prisma: PrismaClient) {}

  handle = async (request: FastifyRequest, reply: FastifyReply) => {
    const signature = request.headers['stripe-signature'] as string;

    if (!signature) {
      return reply.status(400).send({ error: 'Missing Stripe signature' });
    }

    let event: Stripe.Event;

    try {
      // Verificar assinatura do webhook
      event = stripe.webhooks.constructEvent(
        request.body as string, // Raw body
        signature,
        env.STRIPE_WEBHOOK_SECRET,
      );
    } catch (err) {
      console.error('[ImoWeb Stripe] Verificação de assinatura falhou:', err);
      return reply.status(400).send({ error: 'Webhook signature verification failed' });
    }

    // Processar eventos relevantes
    try {
      switch (event.type) {
        case 'customer.subscription.created':
        case 'customer.subscription.updated': {
          const subscription = event.data.object as Stripe.Subscription;
          await this.updateSubscriptionStatus(subscription);
          break;
        }

        case 'customer.subscription.deleted': {
          const subscription = event.data.object as Stripe.Subscription;
          await this.handleSubscriptionCancelled(subscription);
          break;
        }

        case 'invoice.payment_failed': {
          const invoice = event.data.object as Stripe.Invoice;
          await this.handlePaymentFailed(invoice);
          break;
        }

        default:
          console.log(`[ImoWeb Stripe] Evento não tratado: ${event.type}`);
      }
    } catch (error) {
      console.error(`[ImoWeb Stripe] Erro ao processar evento ${event.type}:`, error);
      return reply.status(500).send({ error: 'Erro ao processar webhook' });
    }

    return reply.send({ received: true });
  };

  private async updateSubscriptionStatus(subscription: Stripe.Subscription) {
    const customerId = subscription.customer as string;
    const statusMap: Record<string, string> = {
      active: 'ACTIVE',
      trialing: 'TRIALING',
      past_due: 'PAST_DUE',
      canceled: 'CANCELLED',
      unpaid: 'PAST_DUE',
    };

    const status = statusMap[subscription.status] || 'INACTIVE';

    await this.prisma.user.updateMany({
      where: { stripeCustomerId: customerId },
      data: { subscriptionStatus: status as any },
    });

    console.log(`[ImoWeb Stripe] Assinatura atualizada: ${customerId} → ${status}`);
  }

  private async handleSubscriptionCancelled(subscription: Stripe.Subscription) {
    const customerId = subscription.customer as string;
    await this.prisma.user.updateMany({
      where: { stripeCustomerId: customerId },
      data: { subscriptionStatus: 'CANCELLED' },
    });
    console.log(`[ImoWeb Stripe] Assinatura cancelada: ${customerId}`);
  }

  private async handlePaymentFailed(invoice: Stripe.Invoice) {
    const customerId = invoice.customer as string;
    await this.prisma.user.updateMany({
      where: { stripeCustomerId: customerId },
      data: { subscriptionStatus: 'PAST_DUE' },
    });
    console.log(`[ImoWeb Stripe] Pagamento falhou: ${customerId}`);
  }
}
