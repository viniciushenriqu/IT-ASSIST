import Database from 'better-sqlite3';
import { mkdirSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const DB_DIR = join(__dirname, '..', 'data');
const DB_PATH = join(DB_DIR, 'it-assist.db');

mkdirSync(DB_DIR, { recursive: true });

const db = new Database(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS chamados (
    id TEXT PRIMARY KEY,
    descricao TEXT NOT NULL,
    tipo_solicitacao TEXT NOT NULL,
    equipamento_recurso TEXT NOT NULL,
    descricao_problema TEXT NOT NULL,
    informacoes_adicionais TEXT NOT NULL,
    orientacao_colaborador TEXT NOT NULL,
    prioridade TEXT NOT NULL,
    justificativa_prioridade TEXT NOT NULL,
    encaminhamento TEXT NOT NULL,
    dados_faltantes INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'Aberto',
    categoria TEXT NOT NULL,
    equipamento TEXT NOT NULL,
    prioridade_display TEXT NOT NULL,
    data TEXT NOT NULL,
    analise_origem TEXT NOT NULL,
    criado_em TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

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
  const stmt = db.prepare(`
    INSERT INTO chamados (
      id, descricao, tipo_solicitacao, equipamento_recurso, descricao_problema,
      informacoes_adicionais, orientacao_colaborador, prioridade, justificativa_prioridade,
      encaminhamento, dados_faltantes, status, categoria, equipamento,
      prioridade_display, data, analise_origem
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  stmt.run(
    chamado.id,
    chamado.descricao,
    chamado.tipo_solicitacao,
    chamado.equipamento_recurso,
    chamado.descricao_problema,
    chamado.informacoes_adicionais,
    chamado.orientacao_colaborador,
    chamado.prioridade,
    chamado.justificativa_prioridade,
    chamado.encaminhamento,
    chamado.dados_faltantes,
    chamado.status,
    chamado.categoria,
    chamado.equipamento,
    chamado.prioridade_display,
    chamado.data,
    chamado.analise_origem
  );
}

export function getAllChamados(): ReturnType<typeof rowToChamado>[] {
  const stmt = db.prepare('SELECT * FROM chamados ORDER BY criado_em DESC');
  const rows = stmt.all() as ChamadoRow[];
  return rows.map(rowToChamado);
}

export function getChamadoById(id: string): ReturnType<typeof rowToChamado> | null {
  const stmt = db.prepare('SELECT * FROM chamados WHERE id = ?');
  const row = stmt.get(id) as ChamadoRow | undefined;
  return row ? rowToChamado(row) : null;
}

export function updateChamadoStatus(id: string, status: string): void {
  const stmt = db.prepare('UPDATE chamados SET status = ? WHERE id = ?');
  stmt.run(status, id);
}

export function getChamadosStats(): {
  total: number;
  abertos: number;
  emAndamento: number;
  resolvidos: number;
  porCategoria: { rotulo: string; valor: number }[];
  porPrioridade: { rotulo: string; valor: number }[];
} {
  const total = db.prepare('SELECT COUNT(*) as count FROM chamados').get() as { count: number };
  const abertos = db.prepare("SELECT COUNT(*) as count FROM chamados WHERE status = 'Aberto'").get() as { count: number };
  const emAndamento = db.prepare("SELECT COUNT(*) as count FROM chamados WHERE status = 'Em andamento'").get() as { count: number };
  const resolvidos = db.prepare("SELECT COUNT(*) as count FROM chamados WHERE status = 'Resolvido'").get() as { count: number };

  const categoriasStmt = db.prepare(`
    SELECT categoria as rotulo, COUNT(*) as valor 
    FROM chamados 
    GROUP BY categoria 
    ORDER BY valor DESC
  `);
  const porCategoria = categoriasStmt.all() as { rotulo: string; valor: number }[];

  const prioridadesStmt = db.prepare(`
    SELECT prioridade_display as rotulo, COUNT(*) as valor 
    FROM chamados 
    GROUP BY prioridade_display 
    ORDER BY 
      CASE prioridade_display 
        WHEN 'Alta' THEN 1 
        WHEN 'Média' THEN 2 
        WHEN 'Baixa' THEN 3 
        ELSE 4 
      END
  `);
  const porPrioridade = prioridadesStmt.all() as { rotulo: string; valor: number }[];

  return {
    total: total.count,
    abertos: abertos.count,
    emAndamento: emAndamento.count,
    resolvidos: resolvidos.count,
    porCategoria,
    porPrioridade,
  };
}

export function getEvolucaoAtendimentos(): { mes: string; total: number }[] {
  const stmt = db.prepare(`
    SELECT strftime('%b', criado_em) as mes, COUNT(*) as total
    FROM chamados
    GROUP BY strftime('%Y-%m', criado_em)
    ORDER BY strftime('%Y-%m', criado_em)
  `);
  return stmt.all() as { mes: string; total: number }[];
}

export default db;