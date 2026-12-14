import type { AnaliseSolicitacao, DadosAnalise, Chamado, ChamadoInput } from '../types';

const API_URL = 'http://localhost:3001';

export async function analisarSolicitacao(dados: DadosAnalise): Promise<AnaliseSolicitacao> {
  const resposta = await fetch(`${API_URL}/api/chamados/analisar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
  });

  if (!resposta.ok) {
    throw new Error(`A análise da solicitação falhou (HTTP ${resposta.status})`);
  }

  return (await resposta.json()) as AnaliseSolicitacao;
}

export async function criarChamado(chamado: ChamadoInput): Promise<{ id: string }> {
  const resposta = await fetch(`${API_URL}/api/chamados`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(chamado),
  });

  if (!resposta.ok) {
    const erro = await resposta.json().catch(() => ({ erro: 'Erro desconhecido' }));
    throw new Error(erro.erro || `Falha ao criar chamado (HTTP ${resposta.status})`);
  }

  return (await resposta.json()) as { id: string };
}

export async function listarChamados(): Promise<Chamado[]> {
  const resposta = await fetch(`${API_URL}/api/chamados`);
  if (!resposta.ok) {
    throw new Error(`Falha ao listar chamados (HTTP ${resposta.status})`);
  }
  return (await resposta.json()) as Chamado[];
}

export async function buscarChamado(id: string): Promise<Chamado | null> {
  const resposta = await fetch(`${API_URL}/api/chamados/${id}`);
  if (resposta.status === 404) return null;
  if (!resposta.ok) {
    throw new Error(`Falha ao buscar chamado (HTTP ${resposta.status})`);
  }
  return (await resposta.json()) as Chamado;
}

export async function atualizarStatusChamado(id: string, status: 'Aberto' | 'Em andamento' | 'Resolvido'): Promise<void> {
  const resposta = await fetch(`${API_URL}/api/chamados/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!resposta.ok) {
    throw new Error(`Falha ao atualizar status (HTTP ${resposta.status})`);
  }
}

export async function buscarEstatisticas(): Promise<{
  total: number;
  abertos: number;
  emAndamento: number;
  resolvidos: number;
  porCategoria: { rotulo: string; valor: number }[];
  porPrioridade: { rotulo: string; valor: number }[];
}> {
  const resposta = await fetch(`${API_URL}/api/dashboard/stats`);
  if (!resposta.ok) {
    throw new Error(`Falha ao buscar estatísticas (HTTP ${resposta.status})`);
  }
  return (await resposta.json()) as {
    total: number;
    abertos: number;
    emAndamento: number;
    resolvidos: number;
    porCategoria: { rotulo: string; valor: number }[];
    porPrioridade: { rotulo: string; valor: number }[];
  };
}

export async function buscarEvolucao(): Promise<{ mes: string; total: number }[]> {
  const resposta = await fetch(`${API_URL}/api/relatorios/evolucao`);
  if (!resposta.ok) {
    throw new Error(`Falha ao buscar evolução (HTTP ${resposta.status})`);
  }
  return (await resposta.json()) as { mes: string; total: number }[];
}