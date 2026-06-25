// =============================================================================
// ImoWeb — Auth Module: Controller
// Handlers de requisições HTTP para autenticação.
// =============================================================================

import type { FastifyRequest, FastifyReply } from 'fastify';
import { AuthService } from './auth.service.js';
import { registerSchema, loginSchema } from './auth.schema.js';
import { AppError } from '../../utils/errors.js';

export class AuthController {
  constructor(private authService: AuthService) {}

  /**
   * POST /auth/register
   */
  register = async (request: FastifyRequest, reply: FastifyReply) => {
    const parsed = registerSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
    }

    try {
      const user = await this.authService.register(parsed.data);
      const token = request.server.jwt.sign({
        userId: user.id,
        email: user.email,
        role: user.role,
      });

      return reply.status(201).send({
        success: true,
        data: { token, user },
      });
    } catch (error) {
      if (error instanceof AppError) {
        return reply.status(error.statusCode).send({
          success: false,
          error: error.message,
        });
      }
      throw error;
    }
  };

  /**
   * POST /auth/login
   */
  login = async (request: FastifyRequest, reply: FastifyReply) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        success: false,
        error: parsed.error.errors.map((e) => e.message).join(', '),
      });
    }

    try {
      const user = await this.authService.login(parsed.data.email, parsed.data.password);
      const token = request.server.jwt.sign({
        userId: user.id,
        email: user.email,
        role: user.role,
      });

      return reply.send({
        success: true,
        data: { token, user },
      });
    } catch (error) {
      if (error instanceof AppError) {
        return reply.status(error.statusCode).send({
          success: false,
          error: error.message,
        });
      }
      throw error;
    }
  };

  /**
   * GET /auth/validate
   * Valida se o token JWT atual é válido.
   */
  validate = async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      await request.jwtVerify();
      const user = await this.authService.findById(request.user.userId);

      if (!user) {
        return reply.status(401).send({
          success: false,
          error: 'Usuário não encontrado.',
        });
      }

      return reply.send({
        success: true,
        data: { valid: true, user },
      });
    } catch {
      return reply.status(401).send({
        success: false,
        data: { valid: false },
        error: 'Token inválido ou expirado.',
      });
    }
  };
}
