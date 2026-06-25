// =============================================================================
// ImoWeb — Server Entry Point
// Inicia o servidor Fastify.
// =============================================================================

import { env } from './config/env.js';
import { buildApp } from './app.js';

async function start() {
  const app = await buildApp();

  try {
    await app.listen({ port: env.PORT, host: env.HOST });
    console.log(`
╔══════════════════════════════════════════════════╗
║                                                  ║
║   🏠  ImoWeb API Server                          ║
║                                                  ║
║   ✅  Rodando em http://${env.HOST}:${env.PORT}         ║
║   📋  Ambiente: ${env.NODE_ENV.padEnd(17)}          ║
║   📦  Prisma: Conectado ao PostgreSQL            ║
║                                                  ║
╚══════════════════════════════════════════════════╝
    `);
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}

start();
