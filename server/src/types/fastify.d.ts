// =============================================================================
// ImoWeb — Fastify Type Augmentation
// Estende os tipos do Fastify para incluir prisma e user no request.
// =============================================================================

import type { PrismaClient } from '@prisma/client';

declare module 'fastify' {
  interface FastifyInstance {
    prisma: PrismaClient;
  }

  interface FastifyRequest {
    /** Dados do usuário autenticado (preenchido pelo authGuard) */
    currentUser?: {
      userId: string;
      email: string;
      role: string;
    };
  }
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: {
      userId: string;
      email: string;
      role: string;
    };
    user: {
      userId: string;
      email: string;
      role: string;
    };
  }
}
