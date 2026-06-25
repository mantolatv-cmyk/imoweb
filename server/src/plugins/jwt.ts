// =============================================================================
// ImoWeb — JWT Plugin for Fastify
// Configura autenticação JWT com @fastify/jwt.
// =============================================================================

import fp from 'fastify-plugin';
import fastifyJwt from '@fastify/jwt';
import type { FastifyInstance } from 'fastify';
import { env } from '../config/env.js';

export default fp(async (fastify: FastifyInstance) => {
  fastify.register(fastifyJwt, {
    secret: env.JWT_SECRET,
    sign: {
      expiresIn: env.JWT_EXPIRES_IN,
    },
  });

  fastify.log.info('🔐 JWT configurado');
});
