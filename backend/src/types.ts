export interface AnaliseSolicitacao {
  tipoSolicitacao: string;
  equipamentoRecurso: string;
  descricaoProblema: string;
  informacoesAdicionais: string[];
  orientacaoColaborador: string[];
  prioridade: 'baixa' | 'media' | 'alta' | 'critica';
  justificativaPrioridade: string;
  encaminhamento: string;
  dadosFaltantes: boolean;
}
