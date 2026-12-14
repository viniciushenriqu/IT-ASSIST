import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { getGeminiClient, analisarSolicitacaoIA } from './gemini.js';
import { ErroIA } from './erroIA.js';
import { 
  createChamado, 
  getAllChamados, 
  getChamadoById, 
  updateChamadoStatus,
  getChamadosStats,
  getEvolucaoAtendimentos
} from './database.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/chamados/analisar', async (req, res) => {
  const corpo = req.body;
  if (corpo === null || typeof corpo !== 'object' || Array.isArray(corpo)) {
    res.status(400).json({ erro: 'Corpo JSON inválido.' });
    return;
  }
  const descricao = (corpo as Record<string, unknown>).descricao;
  if (typeof descricao !== 'string' || descricao.trim() === '') {
    res.status(400).json({ erro: 'A descrição é obrigatória.' });
    return;
  }
  if (descricao.trim().length > 2000) {
    res.status(400).json({ erro: 'A descrição é muito longa (máximo de 2000 caracteres).' });
    return;
  }
  try {
    const analise = await analisarSolicitacaoIA(descricao.trim());
    res.json(analise);
  } catch (ex) {
    if (ex instanceof ErroIA) {
      res.status(ex.status).json({ erro: ex.message });
      return;
    }
    console.error('Erro interno ao processar a análise:', ex);
    res.status(500).json({ erro: 'Erro interno ao processar a solicitação.' });
  }
});

app.post('/api/chamados', async (req, res) => {
  const corpo = req.body;
  if (corpo === null || typeof corpo !== 'object' || Array.isArray(corpo)) {
    res.status(400).json({ erro: 'Corpo JSON inválido.' });
    return;
  }

  const {
    descricao,
    tipoSolicitacao,
    equipamentoRecurso,
    descricaoProblema,
    informacoesAdicionais,
    orientacaoColaborador,
    prioridade,
    justificativaPrioridade,
    encaminhamento,
    dadosFaltantes,
    analiseOrigem
  } = corpo as Record<string, unknown>;

  if (typeof descricao !== 'string' || descricao.trim() === '') {
    res.status(400).json({ erro: 'A descrição é obrigatória.' });
    return;
  }
  if (typeof tipoSolicitacao !== 'string' || tipoSolicitacao.trim() === '') {
    res.status(400).json({ erro: 'O tipo de solicitação é obrigatório.' });
    return;
  }
  if (typeof prioridade !== 'string' || prioridade.trim() === '') {
    res.status(400).json({ erro: 'A prioridade é obrigatória.' });
    return;
  }

  const id = `CDA-${Date.now().toString(36).toUpperCase()}`;
  const now = new Date();
  const data = now.toLocaleDateString('pt-BR');
  
  const prioridadeMap: Record<string, string> = {
    'critica': 'Alta',
    'alta': 'Alta',
    'media': 'Média',
    'baixa': 'Baixa'
  };

  const chamado = {
    id,
    descricao: (descricao as string).trim(),
    tipo_solicitacao: (tipoSolicitacao as string).trim(),
    equipamento_recurso: (equipamentoRecurso as string)?.trim() || '',
    descricao_problema: (descricaoProblema as string)?.trim() || '',
    informacoes_adicionais: JSON.stringify(Array.isArray(informacoesAdicionais) ? informacoesAdicionais : []),
    orientacao_colaborador: JSON.stringify(Array.isArray(orientacaoColaborador) ? orientacaoColaborador : []),
    prioridade: (prioridade as string).trim(),
    justificativa_prioridade: (justificativaPrioridade as string)?.trim() || '',
    encaminhamento: (encaminhamento as string)?.trim() || '',
    dados_faltantes: Boolean(dadosFaltantes) ? 1 : 0,
    status: 'Aberto',
    categoria: (tipoSolicitacao as string).trim(),
    equipamento: (equipamentoRecurso as string)?.trim() || 'Não identificado',
    prioridade_display: prioridadeMap[(prioridade as string).trim()] || 'Baixa',
    data: data,
    analise_origem: (analiseOrigem as string)?.trim() || 'fallback'
  };

  try {
    createChamado(chamado);
    res.status(201).json({ id, message: 'Chamado criado com sucesso.' });
  } catch (ex) {
    console.error('Erro ao criar chamado:', ex);
    res.status(500).json({ erro: 'Erro interno ao criar chamado.' });
  }
});

app.get('/api/chamados', (_req, res) => {
  try {
    const chamados = getAllChamados();
    res.json(chamados);
  } catch (ex) {
    console.error('Erro ao listar chamados:', ex);
    res.status(500).json({ erro: 'Erro interno ao listar chamados.' });
  }
});

app.get('/api/chamados/:id', (req, res) => {
  try {
    const chamado = getChamadoById(req.params.id);
    if (!chamado) {
      res.status(404).json({ erro: 'Chamado não encontrado.' });
      return;
    }
    res.json(chamado);
  } catch (ex) {
    console.error('Erro ao buscar chamado:', ex);
    res.status(500).json({ erro: 'Erro interno ao buscar chamado.' });
  }
});

app.patch('/api/chamados/:id/status', (req, res) => {
  const { status } = req.body as { status?: string };
  if (!status || !['Aberto', 'Em andamento', 'Resolvido'].includes(status)) {
    res.status(400).json({ erro: 'Status inválido.' });
    return;
  }
  try {
    const chamado = getChamadoById(req.params.id);
    if (!chamado) {
      res.status(404).json({ erro: 'Chamado não encontrado.' });
      return;
    }
    updateChamadoStatus(req.params.id, status);
    res.json({ message: 'Status atualizado com sucesso.' });
  } catch (ex) {
    console.error('Erro ao atualizar status:', ex);
    res.status(500).json({ erro: 'Erro interno ao atualizar status.' });
  }
});

app.get('/api/dashboard/stats', (_req, res) => {
  try {
    const stats = getChamadosStats();
    res.json(stats);
  } catch (ex) {
    console.error('Erro ao buscar estatísticas:', ex);
    res.status(500).json({ erro: 'Erro interno ao buscar estatísticas.' });
  }
});

app.get('/api/relatorios/evolucao', (_req, res) => {
  try {
    const evolucao = getEvolucaoAtendimentos();
    res.json(evolucao);
  } catch (ex) {
    console.error('Erro ao buscar evolução:', ex);
    res.status(500).json({ erro: 'Erro interno ao buscar evolução.' });
  }
});

const port = Number(process.env.PORT) || 3001;

const geminiClient = getGeminiClient();

if (geminiClient) {
  console.log('Gemini client initialized');
} else {
  console.log('GEMINI_API_KEY is not configured');
}

app.listen(port, () => {
  console.log(`Backend listening on port ${port}`);
});

export default app;