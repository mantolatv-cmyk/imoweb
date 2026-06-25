# 🏠 ImoWeb — CRM Imobiliário para WhatsApp Web

Micro-SaaS focado em **Corretores de Imóveis e Imobiliárias**. Extensão do Chrome que atua como CRM e automação injetada diretamente no WhatsApp Web, conectada a uma API SaaS centralizada.

## 🏗️ Arquitetura

| Componente | Stack |
|---|---|
| **Extension (Front-end)** | Chrome Extension MV3, React, TypeScript, Tailwind CSS |
| **API (Back-end)** | Node.js, TypeScript, Fastify, Prisma ORM |
| **Banco de Dados** | PostgreSQL |
| **IA** | Google Gemini (qualificação de leads) |
| **Pagamentos** | Stripe (assinaturas) |

## 📁 Estrutura do Projeto

```
ImoWeb/
├── extension/          # Chrome Extension (Front-end)
│   ├── src/
│   │   ├── background/    # Service Worker
│   │   ├── content/       # Content Scripts + React Components
│   │   ├── popup/         # Popup da extensão
│   │   ├── shared/        # Tipos, API client, storage
│   │   └── styles/        # CSS
│   └── public/            # manifest.json + icons
│
├── server/             # API SaaS (Back-end)
│   ├── prisma/            # Schema + seed
│   └── src/
│       ├── config/        # Validação de env vars
│       ├── plugins/       # Prisma, JWT, CORS
│       ├── modules/       # auth, leads, properties, reminders, ai, webhooks
│       ├── middleware/     # Auth guard
│       └── utils/         # Error classes
│
└── .env.example        # Template de variáveis de ambiente
```

## 🚀 Setup

### Pré-requisitos
- Node.js 20+
- PostgreSQL 15+
- Google Chrome

### Back-end (API)

```bash
cd server
npm install

# Configurar variáveis de ambiente
cp ../.env.example .env
# Edite o .env com suas credenciais

# Rodar migrations e seed
npx prisma migrate dev --name init
npm run db:seed

# Iniciar servidor de desenvolvimento
npm run dev
```

### Front-end (Extensão)

```bash
cd extension
npm install

# Iniciar build em modo watch
npm run dev
```

Após o build:
1. Abra `chrome://extensions/`
2. Ative o **Modo do desenvolvedor**
3. Clique em **Carregar sem compactação**
4. Selecione a pasta `extension/dist`
5. Abra o [WhatsApp Web](https://web.whatsapp.com/)

## 📋 Funcionalidades

### Extensão Chrome
- ✅ **Sidebar CRM** — Painel colapsável injetado no WhatsApp Web
- ✅ **Kanban Imobiliário** — 7 etapas: Lead → Contato → Visita → Proposta → Crédito → Contrato → Pós-Venda
- ✅ **Badges nos Chats** — Tags coloridas identificando a etapa de cada lead
- ✅ **Catálogo Rápido** — Envie fichas de imóveis diretamente no chat
- ✅ **Login/Status** — Popup com autenticação e controle de licença

### API SaaS
- ✅ **Autenticação JWT** — Register, Login, Token Validation
- ✅ **CRUD de Leads** — Sincronizado com a extensão
- ✅ **CRUD de Imóveis** — Abastecer o catálogo da extensão
- ✅ **Lembretes** — Agendamento de follow-ups e visitas
- ✅ **IA (Gemini)** — Qualificação automática de leads
- ✅ **Webhooks Stripe** — Controle de assinatura
- ✅ **Webhooks Portais** — Receber leads de Zap Imóveis/VivaReal

### Resiliência
- ✅ **domSelectors.ts** — Seletores centralizados com fallback automático
- ✅ **Relatório de seletores quebrados** — Log silencioso para a API

## 🔐 Usuário Demo (após seed)

```
📧 Email: demo@imoweb.com.br
🔑 Senha: 12345678
```

## 📜 Licença

Proprietary — © ImoWeb
