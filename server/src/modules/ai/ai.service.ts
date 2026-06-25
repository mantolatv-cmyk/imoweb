// =============================================================================
// ImoWeb — MÓDULO 4: AI Module — Service
// Qualificação de leads usando Google Gemini AI.
// Recebe histórico de mensagens e extrai dados estruturados do cliente.
// =============================================================================

import { GoogleGenerativeAI } from '@google/generative-ai';
import type { PrismaClient } from '@prisma/client';
import { env } from '../../config/env.js';

/** Resultado da qualificação IA */
export interface AIQualificationResult {
  budget: string | null;
  region: string | null;
  propertyType: string | null;
  purchaseReadiness: 'ALTO' | 'MEDIO' | 'BAIXO' | 'INDEFINIDO';
  summary: string;
}

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);

/**
 * Prompt de sistema para a IA qualificar leads imobiliários.
 */
const SYSTEM_PROMPT = `Você é um assistente de qualificação de leads imobiliários.

Analise o histórico de mensagens de WhatsApp entre um corretor de imóveis e um potencial cliente.

Extraia as seguintes informações do cliente, baseando-se APENAS no que foi mencionado nas mensagens:

1. **Orçamento (budget)**: Faixa de preço que o cliente pode/quer pagar. Exemplos: "R$ 200.000 - R$ 400.000", "Até R$ 800.000", "Não mencionado".
2. **Região de interesse (region)**: Bairro, cidade ou região onde o cliente deseja morar. Exemplos: "Zona Sul de SP", "Centro de Curitiba", "Não mencionado".
3. **Tipo de imóvel (propertyType)**: Tipo de imóvel desejado. Exemplos: "Apartamento 2 quartos", "Casa com quintal", "Sala comercial", "Não mencionado".
4. **Prontidão de compra (purchaseReadiness)**: Avalie se o cliente está pronto para comprar:
   - ALTO: Tem urgência, financiamento aprovado, ou quer fechar logo.
   - MEDIO: Está pesquisando ativamente, faz perguntas específicas.
   - BAIXO: Está só dando uma olhada, sem pressa.
   - INDEFINIDO: Não há informação suficiente para avaliar.
5. **Resumo (summary)**: Uma frase curta descrevendo o perfil do lead.

IMPORTANTE: Retorne APENAS um JSON válido no formato exato abaixo, sem markdown, sem explicações:
{
  "budget": "...",
  "region": "...",
  "propertyType": "...",
  "purchaseReadiness": "ALTO|MEDIO|BAIXO|INDEFINIDO",
  "summary": "..."
}

Se alguma informação não foi mencionada nas mensagens, use null para o campo.`;

export class AIService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Qualifica um lead com base no histórico de mensagens.
   * Envia as mensagens para o Gemini e extrai dados estruturados.
   */
  async qualifyLead(
    leadId: string,
    userId: string,
    messages: string[],
  ): Promise<AIQualificationResult> {
    // Montar o prompt com as mensagens
    const messagesText = messages.map((m, i) => `[${i + 1}] ${m}`).join('\n');
    const userPrompt = `Histórico de mensagens do WhatsApp:\n\n${messagesText}\n\nAnalise e retorne o JSON de qualificação.`;

    // Chamar o Gemini
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const result = await model.generateContent({
      contents: [
        { role: 'user', parts: [{ text: SYSTEM_PROMPT + '\n\n' + userPrompt }] },
      ],
    });

    const responseText = result.response.text();

    // Parsear o JSON da resposta
    let qualification: AIQualificationResult;
    try {
      // Extrair JSON da resposta (pode vir com markdown ```json ... ```)
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Resposta da IA não contém JSON válido');
      }
      qualification = JSON.parse(jsonMatch[0]) as AIQualificationResult;
    } catch {
      console.error('[ImoWeb AI] Resposta bruta da IA:', responseText);
      qualification = {
        budget: null,
        region: null,
        propertyType: null,
        purchaseReadiness: 'INDEFINIDO',
        summary: 'Não foi possível qualificar automaticamente.',
      };
    }

    // Normalizar purchaseReadiness
    const validReadiness = ['ALTO', 'MEDIO', 'BAIXO', 'INDEFINIDO'];
    if (!validReadiness.includes(qualification.purchaseReadiness)) {
      qualification.purchaseReadiness = 'INDEFINIDO';
    }

    // Atualizar o lead no banco com os dados extraídos
    await this.prisma.lead.update({
      where: { id: leadId },
      data: {
        budget: qualification.budget,
        region: qualification.region,
        propertyType: qualification.propertyType,
        purchaseReadiness: qualification.purchaseReadiness,
      },
    });

    return qualification;
  }
}
