// =============================================================================
// ImoWeb — Fastify App Initialization
// Cria a instância do Fastify, registra plugins e rotas.
// =============================================================================

import Fastify from 'fastify';
import prismaPlugin from './plugins/prisma.js';
import jwtPlugin from './plugins/jwt.js';
import corsPlugin from './plugins/cors.js';
import { authRoutes } from './modules/auth/auth.routes.js';
import { leadsRoutes } from './modules/leads/leads.routes.js';
import { propertiesRoutes } from './modules/properties/properties.routes.js';
import { remindersRoutes } from './modules/reminders/reminders.routes.js';
import { aiRoutes } from './modules/ai/ai.routes.js';
import { webhooksRoutes } from './modules/webhooks/webhooks.routes.js';
import { AppError } from './utils/errors.js';

export async function buildApp() {
  const fastify = Fastify({
    logger: {
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
      transport:
        process.env.NODE_ENV !== 'production'
          ? { target: 'pino-pretty', options: { colorize: true } }
          : undefined,
    },
  });

  // ─── Plugins ──────────────────────────────────────────────────────────
  await fastify.register(corsPlugin);
  await fastify.register(jwtPlugin);
  await fastify.register(prismaPlugin);

  // ─── Routes ───────────────────────────────────────────────────────────
  fastify.register(authRoutes, { prefix: '/auth' });
  fastify.register(leadsRoutes, { prefix: '/leads' });
  fastify.register(propertiesRoutes, { prefix: '/properties' });
  fastify.register(remindersRoutes, { prefix: '/reminders' });
  fastify.register(aiRoutes, { prefix: '/ai' });
  fastify.register(webhooksRoutes, { prefix: '/webhooks' });

  // ─── Health Check ─────────────────────────────────────────────────────
  fastify.get('/health', async () => ({
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  }));

  // ─── Global Error Handler ─────────────────────────────────────────────
  fastify.setErrorHandler((error, _request, reply) => {
    fastify.log.error(error);

    if (error instanceof AppError) {
      return reply.status(error.statusCode).send({
        success: false,
        error: error.message,
      });
    }

    // Erros de validação do Fastify
    if (error.validation) {
      return reply.status(400).send({
        success: false,
        error: 'Dados de entrada inválidos.',
        details: error.validation,
      });
    }

    // Erro genérico
    return reply.status(500).send({
      success: false,
      error:
        process.env.NODE_ENV === 'production'
          ? 'Erro interno do servidor.'
          : error.message,
    });
  });

  return fastify;
}
