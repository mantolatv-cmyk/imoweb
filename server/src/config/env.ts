// =============================================================================
// ImoWeb — Environment Configuration
// Validação de variáveis de ambiente com Zod.
// A aplicação falha imediatamente se uma variável obrigatória estiver ausente.
// =============================================================================

import { z } from 'zod';

const envSchema = z.object({
  // ─── Server ────────────────────────────────────────────────────────
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().default(3001),
  HOST: z.string().default('0.0.0.0'),

  // ─── Database ──────────────────────────────────────────────────────
  DATABASE_URL: z.string().url('DATABASE_URL deve ser uma URL válida de conexão PostgreSQL'),

  // ─── Authentication ────────────────────────────────────────────────
  JWT_SECRET: z.string().min(32, 'JWT_SECRET deve ter pelo menos 32 caracteres'),
  JWT_EXPIRES_IN: z.string().default('7d'),

  // ─── Stripe ────────────────────────────────────────────────────────
  STRIPE_SECRET_KEY: z.string().startsWith('sk_', 'STRIPE_SECRET_KEY deve começar com sk_'),
  STRIPE_WEBHOOK_SECRET: z.string().startsWith('whsec_', 'STRIPE_WEBHOOK_SECRET deve começar com whsec_'),

  // ─── Google Gemini AI ──────────────────────────────────────────────
  GEMINI_API_KEY: z.string().min(1, 'GEMINI_API_KEY é obrigatório'),

  // ─── CORS ──────────────────────────────────────────────────────────
  CORS_ORIGIN: z.string().default('*'),
});

export type Env = z.infer<typeof envSchema>;

/**
 * Valida e retorna as variáveis de ambiente.
 * Lança um erro fatal se alguma variável obrigatória estiver ausente.
 */
function validateEnv(): Env {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error('❌ Variáveis de ambiente inválidas:');
    console.error(result.error.flatten().fieldErrors);
    process.exit(1);
  }

  return result.data;
}

/** Variáveis de ambiente validadas (singleton) */
export const env = validateEnv();
