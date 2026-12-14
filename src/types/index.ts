export type Prioridade = 'Alta' | 'Média' | 'Baixa';
export type StatusChamado = 'Aberto' | 'Em andamento' | 'Resolvido';

export type PrioridadeAnalise = 'baixa' | 'media' | 'alta' | 'critica';

export interface Chamado {
  id: string;
  descricao: string;
  tipoSolicitacao: string;
  equipamentoRecurso: string;
  descricaoProblema: string;
  informacoesAdicionais: string[];
  orientacaoColaborador: string[];
  prioridade: PrioridadeAnalise;
  justificativaPrioridade: string;
  encaminhamento: string;
  dadosFaltantes: boolean;
  status: StatusChamado;
  categoria: string;
  equipamento: string;
  prioridadeDisplay: Prioridade;
  data: string;
  analiseOrigem: 'gemini' | 'fallback';
  criadoEm: string;
}

export interface AnaliseSolicitacao {
  tipoSolicitacao: string;
  equipamentoRecurso: string;
  descricaoProblema: string;
  informacoesAdicionais: string[];
  orientacaoColaborador: string[];
  prioridade: PrioridadeAnalise;
  justificativaPrioridade: string;
  encaminhamento: string;
  dadosFaltantes: boolean;
  analiseOrigem?: 'gemini' | 'fallback';
}

export interface DadosAnalise {
  descricao: string;
}

export interface ChamadoInput {
  descricao: string;
  tipoSolicitacao: string;
  equipamentoRecurso: string;
  descricaoProblema: string;
  informacoesAdicionais: string[];
  orientacaoColaborador: string[];
  prioridade: 'baixa' | 'media' | 'alta' | 'critica';
  justificativaPrioridade: string;
  encaminhamento: string;
  dadosFaltantes: boolean;
  analiseOrigem: 'gemini' | 'fallback';
}