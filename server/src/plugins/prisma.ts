// =============================================================================
// ImoWeb — Prisma Plugin for Fastify
// Registra o Prisma Client como decorador no Fastify para acesso em rotas.
// =============================================================================

import fp from 'fastify-plugin';
import { PrismaClient } from '@prisma/client';
import type { FastifyInstance } from 'fastify';

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'warn', 'error'] : ['error'],
});

export default fp(async (fastify: FastifyInstance) => {
  // Conectar ao banco
  await prisma.$connect();
  fastify.log.info('📦 Prisma conectado ao PostgreSQL');

  // Decorar a instância Fastify com o client Prisma
  fastify.decorate('prisma', prisma);

  // Desconectar ao encerrar o servidor
  fastify.addHook('onClose', async () => {
    await prisma.$disconnect();
    fastify.log.info('📦 Prisma desconectado');
  });
});
