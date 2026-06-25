// =============================================================================
// ImoWeb — Auth Module: Routes
// Definição das rotas de autenticação.
// =============================================================================

import type { FastifyInstance } from 'fastify';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

export async function authRoutes(fastify: FastifyInstance): Promise<void> {
  const authService = new AuthService(fastify.prisma);
  const controller = new AuthController(authService);

  // POST /auth/register — Registro de novo corretor
  fastify.post('/register', controller.register);

  // POST /auth/login — Login e geração de JWT
  fastify.post('/login', controller.login);

  // GET /auth/validate — Validação do token da extensão
  fastify.get('/validate', controller.validate);
}
