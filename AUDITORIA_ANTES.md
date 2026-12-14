# AUDITORIA ANTES - IT Assist

## Estrutura do Projeto

### Frontend (`/src`)
- **Framework**: React 19 + TypeScript + Vite
- **Roteamento**: Manual via estado React (`App.tsx` + `Sidebar.tsx`)
- **Páginas**: Dashboard, NovoChamado, Historico (Solicitações), Relatorios, Configuracoes
- **Componentes**: Sidebar, Header, Badges, StatCard, BarraHorizontal, Modal, AnaliseResultado
- **Serviços**: `api.ts` (chamada ao backend), `dadosDemonstrativos.ts` (dados mockados)
- **Tipos**: `src/types/index.ts`

### Backend (`/backend`)
- **Runtime**: Node.js + Express 5 + TypeScript
- **IA**: Google Gemini (`@google/genai` v3.9.0) - modelo `gemini-3.8-flash`
- **Endpoints**:
  - `GET /api/health` - health check
  - `POST /api/chamados/analisar` - análise via Gemini com fallback
- **Validação**: `analiseValidator.ts` - valida 9 campos obrigatórios
- **Fallback**: Implementado para timeout/erro da API (baseado em palavras-chave)

## Dados Mockados Identificados

### Frontend (`src/services/dadosDemonstrativos.ts`)
- **7 chamados fictícios** com IDs CDA-001 a CDA-007
- **Evolução de atendimentos** fictícia (Jun-Nov 2026)
- Usados diretamente em: Dashboard, Historico, Relatorios

### Backend
- Nenhum dado mockado no backend (apenas fallback)

## Funcionalidades Atuais

### Novo Chamado (`NovoChamado.tsx`)
- Formulário com textarea para descrição
- Botão "Analisar solicitação" → chama `POST /api/chamados/analisar`
- Exibe resultado da análise (`AnaliseResultado`)
- **NÃO** tem botão "Enviar chamado"
- **NÃO** salva o chamado

### Dashboard
- Usa dados mockados de `dadosDemonstrativos.ts`
- Estatísticas calculadas em tempo real
- Gráficos via `BarraHorizontal`

### Solicitações (Historico)
- Lista chamados mockados
- Filtros: categoria, prioridade, status
- Modal com detalhes (sem análise da IA)

### Relatórios
- Usa dados mockados
- Gráficos de barras e progresso
- Evolução mensal fictícia

### Configurações
- Identificação fixa "Ana Souza"
- Status backend fixo "Operacional"
- Texto sobre IA

## Integração Gemini
- **Funcional**: Backend tem endpoint `/api/chamados/analisar`
- **Modelo**: `gemini-3.8-flash` (único funcional)
- **Fallback**: Implementado para timeout/erro (palavras-chave)
- **Chave**: Em `.env` (não versionada)
- **Validação**: 9 campos obrigatórios validados

## Persistência
- **NENHUMA** - Dados apenas em memória (mock)
- Backend não tem banco de dados
- Frontend usa dados estáticos importados
- Recarregar página perde tudo

## Estado Git
- **NÃO É UM REPOSITÓRIO GIT** (`fatal: not a git repository`)
- Nenhum commit, branch ou remote
- `.gitignore` existe (frontend + backend)

## Segurança
- `.env` no `.gitignore` (frontend + backend)
- `.env.example` sem valores reais
- Chave Gemini apenas no backend

## Arquivos de Teste/Lixo
- `backend/test-models.js` - arquivo de teste residual

---

**Conclusão**: O projeto tem frontend completo e integração Gemini funcional com fallback, mas **não tem persistência**, **não tem endpoints de CRUD**, **não tem botão "Enviar chamado"**, e **usa dados 100% mockados** no frontend.