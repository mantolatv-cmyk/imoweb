// =============================================================================
// ImoWeb — Auth Guard Middleware
// Middleware de autenticação JWT para proteger rotas.
// =============================================================================

import type { FastifyRequest, FastifyReply } from 'fastify';

/**
 * Middleware que verifica o token JWT no header Authorization.
 * Popula `request.currentUser` com os dados do payload do token.
 *
 * Uso nas rotas:
 * ```ts
 * fastify.get('/protected', { preHandler: [authGuard] }, handler);
 * ```
 */
export async function authGuard(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  try {
    // @fastify/jwt automaticamente valida o token e popula request.user
    await request.jwtVerify();

    // Copiar dados do token para currentUser (melhor semântica)
    request.currentUser = {
      userId: request.user.userId,
      email: request.user.email,
      role: request.user.role,
    };
  } catch (error) {
    reply.status(401).send({
      success: false,
      error: 'Token inválido ou expirado. Faça login novamente.',
    });
  }
}

/**
 * Middleware que requer role de ADMIN_IMOBILIARIA.
 * Deve ser usado APÓS authGuard.
 */
export async function adminGuard(
  request: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  if (request.currentUser?.role !== 'ADMIN_IMOBILIARIA') {
    reply.status(403).send({
      success: false,
      error: 'Acesso restrito a administradores de imobiliária.',
    });
  }
}
