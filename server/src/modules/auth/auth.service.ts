// =============================================================================
// ImoWeb — Auth Module: Service
// Lógica de negócio de autenticação (register, login, validate).
// =============================================================================

import bcrypt from 'bcryptjs';
import type { PrismaClient, UserRole } from '@prisma/client';
import { ConflictError, UnauthorizedError } from '../../utils/errors.js';

export class AuthService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Registra um novo usuário.
   */
  async register(data: {
    email: string;
    password: string;
    name: string;
    role: UserRole;
  }) {
    // Verificar se o e-mail já existe
    const existing = await this.prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existing) {
      throw new ConflictError('Este e-mail já está cadastrado.');
    }

    // Hash da senha
    const passwordHash = await bcrypt.hash(data.password, 12);

    // Criar usuário
    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        name: data.name,
        role: data.role,
        subscriptionStatus: 'TRIALING', // Novo usuário começa em trial
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        subscriptionStatus: true,
        createdAt: true,
      },
    });

    return user;
  }

  /**
   * Autentica um usuário com email e senha.
   */
  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedError('E-mail ou senha incorretos.');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError('E-mail ou senha incorretos.');
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      subscriptionStatus: user.subscriptionStatus,
      createdAt: user.createdAt,
    };
  }

  /**
   * Busca um usuário pelo ID (para validação de token).
   */
  async findById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        subscriptionStatus: true,
        createdAt: true,
      },
    });

    return user;
  }
}
