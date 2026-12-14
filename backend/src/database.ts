import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_DIR = join(__dirname, '..', 'data');
const DB_PATH = join(DB_DIR, 'it-assist.json');

mkdirSync(DB_DIR, { recursive: true });

function loadDB(): ChamadoRow[] {
  if (!existsSync(DB_PATH)) {
    writeFileSync(DB_PATH, '[]');
    return [];
  }
  try {
    const data = readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function saveDB(data: ChamadoRow[]): void {
  writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

export interface ChamadoRow {
  id: string;
  descricao: string;
  tipo_solicitacao: string;
  equipamento_recurso: string;
  descricao_problema: string;
  informacoes_adicionais: string;
  orientacao_colaborador: string;
  prioridade: string;
  justificativa_prioridade: string;
  encaminhamento: string;
  dados_faltantes: number;
  status: string;
  categoria: string;
  equipamento: string;
  prioridade_display: string;
  data: string;
  analise_origem: string;
  criado_em: string;
}

function rowToChamado(row: ChamadoRow) {
  return {
    id: row.id,
    descricao: row.descricao,
    tipoSolicitacao: row.tipo_solicitacao,
    equipamentoRecurso: row.equipamento_recurso,
    descricaoProblema: row.descricao_problema,
    informacoesAdicionais: JSON.parse(row.informacoes_adicionais),
    orientacaoColaborador: JSON.parse(row.orientacao_colaborador),
    prioridade: row.prioridade,
    justificativaPrioridade: row.justificativa_prioridade,
    encaminhamento: row.encaminhamento,
    dadosFaltantes: Boolean(row.dados_faltantes),
    status: row.status,
    categoria: row.categoria,
    equipamento: row.equipamento,
    prioridadeDisplay: row.prioridade_display,
    data: row.data,
    analiseOrigem: row.analise_origem,
    criadoEm: row.criado_em,
  };
}

export function createChamado(chamado: Omit<ChamadoRow, 'id' | 'criado_em'> & { id: string }): void {
  const db = loadDB();
  db.push(chamado);
  saveDB(db);
}

export function getAllChamados(): ReturnType<typeof rowToChamado>[] {
  const db = loadDB();
  return db
    .sort((a, b) => new Date(b.criado_em).getTime() - new Date(a.criado_em).getTime())
    .map(rowToChamado);
}

export function getChamadoById(id: string): ReturnType<typeof rowToChamado> | null {
  const db = loadDB();
  const row = db.find((r) => r.id === id);
  return row ? rowToChamado(row) : null;
}

export function updateChamadoStatus(id: string, status: string): void {
  const db = loadDB();
  const idx = db.findIndex((r) => r.id === id);
  if (idx !== -1) {
    db[idx].status = status;
    saveDB(db);
  }
}

export function getChamadosStats(): {
  total: number;
  abertos: number;
  emAndamento: number;
  resolvidos: number;
  porCategoria: { rotulo: string; valor: number }[];
  porPrioridade: { rotulo: string; valor: number }[];
} {
  const db = loadDB();
  const total = db.length;
  const abertos = db.filter((r) => r.status === 'Aberto').length;
  const emAndamento = db.filter((r) => r.status === 'Em andamento').length;
  const resolvidos = db.filter((r) => r.status === 'Resolvido').length;

  const categoriaMap = new Map<string, number>();
  db.forEach((r) => {
    categoriaMap.set(r.categoria, (categoriaMap.get(r.categoria) || 0) + 1);
  });
  const porCategoria = Array.from(categoriaMap.entries())
    .map(([rotulo, valor]) => ({ rotulo, valor }))
    .sort((a, b) => b.valor - a.valor);

  const prioridadeMap = new Map<string, number>();
  db.forEach((r) => {
    prioridadeMap.set(r.prioridade_display, (prioridadeMap.get(r.prioridade_display) || 0) + 1);
  });
  const prioridadeOrder = { 'Alta': 1, 'Média': 2, 'Baixa': 3 };
  const porPrioridade = Array.from(prioridadeMap.entries())
    .map(([rotulo, valor]) => ({ rotulo, valor }))
    .sort((a, b) => (prioridadeOrder[a.rotulo as keyof typeof prioridadeOrder] || 4) - (prioridadeOrder[b.rotulo as keyof typeof prioridadeOrder] || 4));

  return {
    total,
    abertos,
    emAndamento,
    resolvidos,
    porCategoria,
    porPrioridade,
  };
}

export function getEvolucaoAtendimentos(): { mes: string; total: number }[] {
  const db = loadDB();
  const mesMap = new Map<string, number>();
  db.forEach((r) => {
    const date = new Date(r.criado_em);
    const mes = date.toLocaleString('pt-BR', { month: 'short' });
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    mesMap.set(key, (mesMap.get(key) || 0) + 1);
  });
  return Array.from(mesMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, total]) => {
      const [year, month] = key.split('-');
      const date = new Date(Number(year), Number(month) - 1);
      const mes = date.toLocaleString('pt-BR', { month: 'short' });
      return { mes, total };
    });
}