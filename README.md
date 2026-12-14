# IT Assist

IT Assist é um Assistente Inteligente de Suporte Técnico, desenvolvido para um desafio de processo seletivo na área de Tecnologia da Informação. Nesta etapa o ambiente de desenvolvimento foi preparado: frontend (React + TypeScript + Vite), backend (Node.js + TypeScript + Express + CORS + Dotenv) e integração com a Google Gemini API (SDK oficial `@google/genai`). As funcionalidades da aplicação serão desenvolvidas nas próximas etapas.

## Tecnologias utilizadas

- Frontend: React, TypeScript, Vite, CSS, Lucide React (para ícones)
- Backend: Node.js, TypeScript, Express, CORS, Dotenv
- Inteligência Artificial: Google Gemini API (SDK oficial `@google/genai`)

## Estrutura de pastas

```
it-assist/
├── backend/
│   ├── src/
│   │   ├── server.ts
│   │   └── gemini.ts
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
├── src/
│   ├── components/
│   │   ├── AnaliseResultado.tsx
│   │   ├── BarraHorizontal.tsx
│   │   ├── Badges.tsx
│   │   ├── Header.tsx
│   │   ├── Modal.tsx
│   │   ├── Sidebar.tsx
│   │   └── StatCard.tsx
│   ├── pages/
│   │   ├── Configuracoes.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Historico.tsx
│   │   ├── NovoChamado.tsx
│   │   └── Relatorios.tsx
│   ├── services/
│   │   ├── api.ts
│   │   └── dadosDemonstrativos.ts
│   ├── types/
│   │   └── index.ts
│   ├── App.tsx
│   └── index.css
├── public/
├── .gitignore
├── package.json
└── README.md
```

Os arquivos gerados pelo Vite (index.html, vite.config.ts, tsconfig.json, tsconfig.app.json, tsconfig.node.json, .oxlintrc.json, src/main.tsx, src/App.css, src/assets) foram preservados. A interface atual expõe as páginas Dashboard, Novo chamado, Solicitações, Relatórios e Configurações, com dados demonstrativos fictícios enquanto o backend não possuir persistência. A análise de novos chamados consome a rota `POST /api/chamados/analisar`, que será implementada na próxima etapa.

## Requisitos para execução

- Node.js >= 22 (recomendado pelo SDK atual do Google Gen AI)
- npm
- Git (opcional, para versionamento)

## Como instalar as dependências

Na raiz do projeto (frontend):

```bash
npm install
```

Instalar o Lucide React (ícones):

```bash
npm install lucide-react
```

Na pasta `backend`:

```bash
cd backend
npm install
```

## Como iniciar o frontend

Na raiz do projeto:

```bash
npm run dev
```

O Vite inicia o servidor de desenvolvimento em http://localhost:5173.

## Como iniciar o backend

Na pasta `backend`:

```bash
npm run dev
```

Ou, para execução única:

```bash
npm start
```

O backend inicia em http://localhost:3001.

## Como configurar a variável GEMINI_API_KEY

A chave da Gemini API fica exclusivamente no backend e nunca no frontend.

1. Crie o arquivo `.env` a partir do `.env.example` dentro de `backend`:

```bat
cd backend
copy .env.example .env
```

Em Linux/macOS, use `cp .env.example .env` no lugar do comando `copy`.

2. Abra `backend/.env` e preencha a chave real (nunca commit o `.env`):

```
GEMINI_API_KEY=sua-chave-da-gemini
```

A variável `PORT` (opcional) define a porta do backend (padrão: 3001).

## Como testar a rota de saúde

Com o backend em execução (`npm run dev` em `backend`), acesse:

```
http://localhost:3001/api/health
```

A resposta deve ser um JSON com status de funcionamento:

```json
{ "status": "ok" }
```

Também é possível testar com curl:

```bash
curl http://localhost:3001/api/health
```
