// =============================================================================
// ImoWeb — Database Seed
// Popula o banco com dados iniciais para desenvolvimento.
// =============================================================================

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function seed() {
  console.log('🌱 Iniciando seed do banco de dados...');

  // ─── Criar usuário demo ─────────────────────────────────────────────
  const passwordHash = await bcrypt.hash('12345678', 12);

  const user = await prisma.user.upsert({
    where: { email: 'demo@imoweb.com.br' },
    update: {},
    create: {
      email: 'demo@imoweb.com.br',
      passwordHash,
      name: 'João Corretor',
      role: 'CORRETOR',
      subscriptionStatus: 'ACTIVE',
    },
  });

  console.log(`✅ Usuário criado: ${user.email}`);

  // ─── Criar imóveis demo ─────────────────────────────────────────────
  const properties = await Promise.all([
    prisma.property.create({
      data: {
        title: 'Apartamento Jardins - 3 Quartos',
        code: 'APT-001',
        price: 650000,
        type: 'VENDA',
        address: 'Rua das Flores, 123 - Jardins, São Paulo/SP',
        bedrooms: 3,
        bathrooms: 2,
        area: 95,
        imageUrls: ['https://placehold.co/800x600/0c8de9/fff?text=APT-001'],
        userId: user.id,
      },
    }),
    prisma.property.create({
      data: {
        title: 'Casa Alphaville - Alto Padrão',
        code: 'CAS-002',
        price: 1200000,
        type: 'VENDA',
        address: 'Alameda dos Cedros, 456 - Alphaville, Barueri/SP',
        bedrooms: 4,
        bathrooms: 3,
        area: 250,
        imageUrls: ['https://placehold.co/800x600/059669/fff?text=CAS-002'],
        userId: user.id,
      },
    }),
    prisma.property.create({
      data: {
        title: 'Studio Vila Madalena',
        code: 'STU-003',
        price: 2800,
        type: 'LOCACAO',
        address: 'Rua Harmonia, 789 - Vila Madalena, São Paulo/SP',
        bedrooms: 1,
        bathrooms: 1,
        area: 35,
        imageUrls: ['https://placehold.co/800x600/f59e0b/fff?text=STU-003'],
        userId: user.id,
      },
    }),
  ]);

  console.log(`✅ ${properties.length} imóveis criados`);

  // ─── Criar leads demo ───────────────────────────────────────────────
  const leads = await Promise.all([
    prisma.lead.create({
      data: {
        whatsappId: '5511999990001',
        name: 'Maria Silva',
        phone: '+55 11 99999-0001',
        currentStage: 'PRIMEIRO_CONTATO',
        notes: 'Interessada no APT-001. Quer agendar visita.',
        budget: 'R$ 500.000 - R$ 700.000',
        region: 'Jardins, São Paulo',
        userId: user.id,
        propertyInterestId: properties[0].id,
      },
    }),
    prisma.lead.create({
      data: {
        whatsappId: '5511999990002',
        name: 'Carlos Santos',
        phone: '+55 11 99999-0002',
        currentStage: 'VISITA_AGENDADA',
        notes: 'Visita marcada para sábado 14h na casa de Alphaville.',
        purchaseReadiness: 'ALTO',
        userId: user.id,
        propertyInterestId: properties[1].id,
      },
    }),
    prisma.lead.create({
      data: {
        whatsappId: '5511999990003',
        name: 'Ana Oliveira',
        phone: '+55 11 99999-0003',
        currentStage: 'LEAD_RECEBIDO',
        notes: 'Chegou pelo Zap Imóveis, busca locação na Vila Madalena.',
        userId: user.id,
      },
    }),
    prisma.lead.create({
      data: {
        whatsappId: '5511999990004',
        name: 'Roberto Mendes',
        phone: '+55 11 99999-0004',
        currentStage: 'PROPOSTA_ENVIADA',
        notes: 'Proposta de R$ 620.000 no APT-001. Aguardando resposta.',
        budget: 'R$ 600.000 - R$ 650.000',
        purchaseReadiness: 'ALTO',
        userId: user.id,
        propertyInterestId: properties[0].id,
      },
    }),
  ]);

  console.log(`✅ ${leads.length} leads criados`);

  // ─── Criar lembretes demo ───────────────────────────────────────────
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(10, 0, 0, 0);

  await prisma.reminder.create({
    data: {
      title: 'Ligar para Maria Silva sobre visita',
      scheduledTo: tomorrow,
      leadId: leads[0].id,
      userId: user.id,
    },
  });

  console.log('✅ 1 lembrete criado');

  console.log('\n🎉 Seed concluído com sucesso!');
  console.log('   📧 Login: demo@imoweb.com.br');
  console.log('   🔑 Senha: 12345678\n');
}

seed()
  .catch((error) => {
    console.error('❌ Erro no seed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
