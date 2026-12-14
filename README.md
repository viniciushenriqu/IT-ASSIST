# IT Assist

IT Assist é um Assistente Inteligente de Suporte Técnico, desenvolvido para um desafio de processo seletivo na área de Tecnologia da Informação.

Sistema completo com:
- **Frontend**: React 19 + TypeScript + Vite + Lucide React
- **Backend**: Node.js + Express 5 + TypeScript + SQLite (better-sqlite3)
- **IA**: Google Gemini API (`@google/genai`) com fallback local
- **Persistência**: SQLite (better-sqlite3) - dados sobrevivem a reinícios

## Tecnologias

- **Frontend**: React 19, TypeScript, Vite, CSS, Lucide React
- **Backend**: Node.js, Express 5, TypeScript, better-sqlite3, CORS, Dotenv
- **IA**: Google Gemini API (`@google/genai` v3.9+) - modelo `gemini-3.8-flash`
- **Banco**: SQLite (better-sqlite3) - arquivo local `backend/data/it-assist.db`

## Estrutura de Pastas

```
it-assist/
├── backend/
│   ├── src/
│   │   ├── server.ts           # Express + endpoints REST
│   │   ├── gemini.ts           # Integração Gemini + fallback
│   │   ├── database.ts         # SQLite + CRUD
│   │   ├── analiseValidator.ts # Validação 9 campos obrigatórios
│   │   ├── erroIA.ts           # Erros personalizados
│   │   └── types.ts            # Tipos da IA
│   ├── data/                   # Banco SQLite (gitignored)
│   ├── .env                    # Chave API (gitignored)
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── tsconfig.json
├── src/
│   ├── components/
│   │   ├── AnaliseResultado.tsx
│   │   ├── Badges.tsx
│   │   ├── BarraHorizontal.tsx
│   │   ├── Header.tsx
│   │   ├── Modal.tsx
│   │   ├── Sidebar.tsx
│   │   └── StatCard.tsx
│   ├── pages/
│   │   ├── Configuracoes.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Historico.tsx       # Solicitações (dados reais)
│   │   ├── NovoChamado.tsx     # Fluxo completo: analisar → enviar
│   │   └── Relatorios.tsx
│   ├── services/
│   │   ├── api.ts              # CRUD completo + análise
│   │   └── dadosDemonstrativos.ts  # Vazio (estados vazios)
│   ├── types/
│   │   └── index.ts            # Chamado, ChamadoInput, AnaliseSolicitacao
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   └── main.tsx
├── public/
├── .gitignore
├── package.json
├── README.md
├── AUDITORIA_ANTES.md
└── AUDITORIA_DEPOIS.md
```

## Requisitos

- Node.js >= 22
- npm
- Git (opcional)

## Instalação

### Frontend (raiz do projeto)
```bash
npm install
```

### Backend
```bash
cd backend
npm install
```

## Configuração

1. No diretório `backend`, copie o exemplo de ambiente:
   ```bash
   cd backend
   cp .env.example .env   # Linux/macOS
   copy .env.example .env  # Windows
   ```

2. Edite `backend/.env` e preencha sua chave Gemini:
   ```env
   GEMINI_API_KEY=sua-chave-real-da-gemini
   GEMINI_MODEL=gemini-3.8-flash
   PORT=3001
   ```

> **Importante**: A chave fica **apenas no backend**. Nunca commit `.env`. O `.gitignore` já protege.

## Execução

### Desenvolvimento (duas terminais)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
# Inicia em http://localhost:3001 com hot reload (tsx watch)
```

**Terminal 2 - Frontend:**
```bash
npm run dev
# Inicia em http://localhost:5173 com HMR (Vite)
```

### Produção
```bash
# Frontend
npm run build
npm run preview

# Backend
cd backend
npm run build
npm start
```

## Endpoints da API

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/chamados/analisar` | Análise via Gemini (com fallback) |
| `POST` | `/api/chamados` | Criar chamado com análise vinculada |
| `GET` | `/api/chamados` | Listar todos os chamados |
| `GET` | `/api/chamados/:id` | Buscar chamado por ID |
| `PATCH` | `/api/chamados/:id/status` | Atualizar status (Aberto/Em andamento/Resolvido) |
| `GET` | `/api/dashboard/stats` | Estatísticas do dashboard |
| `GET` | `/api/relatorios/evolucao` | Evolução mensal para relatórios |

### Exemplo: Analisar solicitação
```bash
curl -X POST http://localhost:3001/api/chamados/analisar \
  -H "Content-Type: application/json" \
  -d '{"descricao": "Meu monitor não liga"}'
```

**Resposta (9 campos obrigatórios):**
```json
{
  "tipoSolicitacao": "Hardware",
  "equipamentoRecurso": "Monitor",
  "descricaoProblema": "Monitor não apresenta imagem...",
  "informacoesAdicionais": ["..."],
  "orientacaoColaborador": ["..."],
  "prioridade": "media",
  "justificativaPrioridade": "...",
  "encaminhamento": "Equipe de Hardware",
  "dadosFaltantes": false
}
```

> **Origem da análise**: O campo `analiseOrigem` no chamado salvo indica `'gemini'` ou `'fallback'`.

## Fluxo do Usuário (Novo Chamado)

1. Acesse **Novo Chamado** no menu lateral
2. Descreva o problema no textarea
3. Clique **Analisar solicitação** → chama Gemini (ou fallback)
3. Revise a análise (9 campos)
4. Clique **Enviar chamado** → salva no banco (SQLite)
5. Redireciona para **Solicitações** → chamado aparece na lista

## Persistência

- **SQLite** (`better-sqlite3`) - arquivo `backend/data/it-assist.db`
- Tabela `chamados` com todos os campos da análise + metadados
- Dados sobrevivem a: recarregar página, reiniciar backend, reiniciar máquina
- Schema criado automaticamente na primeira execução

## Funcionalidades por Tela

| Tela | Fonte de Dados | Funcionalidades |
|------|----------------|-----------------|
| **Dashboard** | API real (`/dashboard/stats`) | Total, por status, por prioridade, por categoria, recentes |
| **Novo Chamado** | API Gemini + Fallback | Analisar → Enviar → Sucesso/Erro |
| **Solicitações** | API real (`/chamados`) | Lista, filtros, modal detalhes, origem análise |
| **Relatórios** | API real (`/dashboard/stats`, `/relatorios/evolucao`) | Gráficos reais, % resolvidos, evolução mensal |
| **Configurações** | Estático | Identificação, status backend, status IA |

## Estados Vazios

Quando não há chamados:
- Dashboard: cards zerados, "Nenhum chamado cadastrado"
- Solicitações: "Nenhuma solicitação encontrada"
- Relatórios: gráficos zerados, "Nenhum dado disponível"

## Fallback da IA

Quando a API Gemini falha (timeout >30s, rate limit 429, erros 500/502/503):
- Análise baseada em palavras-chave (regras locais)
- Mesmos 9 campos obrigatórios
- Campo `analiseOrigem: 'fallback'` no chamado salvo
- Regras de segurança mantidas (não pede senhas, etc.)

## Testes Manuais Sugeridos

1. Criar chamado "Monitor sem imagem" → Analisar → Enviar → Ver em Solicitações
2. Recarregar página → chamado persiste
3. Reiniciar backend (`npm run dev`) → chamado persiste
4. Dashboard atualiza contadores
5. Relatórios mostram dados reais
6. Segundo chamado "Internet lenta" → cada um mantém sua análise
7. Validações: vazio (400), longo >2000 (400), corpo inválido (400)
8. Simular falha Gemini → fallback ativa

## Build e Type Check

```bash
# Frontend
npm run build          # tsc -b && vite build

# Backend
cd backend
npx tsc --noEmit       # Apenas verificação de tipos
npm run build          # tsc -p tsconfig.json
```

## Segurança

- ✅ `.env` no `.gitignore` (frontend + backend)
- ✅ Chave Gemini **apenas no backend**
- ✅ `.env.example` sem valores reais
- ✅ Nenhum segredo no histórico Git
- ✅ Validação de entrada no backend (400 para inválidos)
- ✅ Rate limit via fallback (429 tratado)

## Repositório

**Público**: https://github.com/viniciushenriqu/IT-ASSIST.git

```bash
git clone https://github.com/viniciushenriqu/IT-ASSIST.git
cd IT-ASSIST
# seguir instruções de instalação acima
```

## Licença

Desenvolvido para desafio de processo seletivo. Uso livre para fins educacionais e de demonstração.