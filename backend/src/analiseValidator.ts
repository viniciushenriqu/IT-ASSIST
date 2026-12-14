import type { AnaliseSolicitacao } from './types.js';

const PRIORIDADES = ['baixa', 'media', 'alta', 'critica'];

export class ErroAnaliseInvalida extends Error {}

export function validarAnalise(dados: unknown): AnaliseSolicitacao {
  if (dados === null || typeof dados !== 'object' || Array.isArray(dados)) {
    throw new ErroAnaliseInvalida('A resposta da IA não é um objeto JSON.');
  }
  const obj = dados as Record<string, unknown>;

  if (typeof obj.tipoSolicitacao !== 'string' || obj.tipoSolicitacao.trim() === '') {
    throw new ErroAnaliseInvalida('O campo tipoSolicitacao é obrigatório.');
  }
  if (typeof obj.equipamentoRecurso !== 'string') {
    throw new ErroAnaliseInvalida('O campo equipamentoRecurso deve ser uma string.');
  }
  if (typeof obj.descricaoProblema !== 'string') {
    throw new ErroAnaliseInvalida('O campo descricaoProblema deve ser uma string.');
  }
  if (!Array.isArray(obj.informacoesAdicionais) || !obj.informacoesAdicionais.every((item) => typeof item === 'string')) {
    throw new ErroAnaliseInvalida('O campo informacoesAdicionais deve ser um array de strings.');
  }
  if (!Array.isArray(obj.orientacaoColaborador) || !obj.orientacaoColaborador.every((item) => typeof item === 'string')) {
    throw new ErroAnaliseInvalida('O campo orientacaoColaborador deve ser um array de strings.');
  }
  if (typeof obj.prioridade !== 'string' || !PRIORIDADES.includes(obj.prioridade)) {
    throw new ErroAnaliseInvalida('O campo prioridade deve ser "baixa", "media", "alta" ou "critica".');
  }
  if (typeof obj.justificativaPrioridade !== 'string') {
    throw new ErroAnaliseInvalida('O campo justificativaPrioridade deve ser uma string.');
  }
  if (typeof obj.encaminhamento !== 'string') {
    throw new ErroAnaliseInvalida('O campo encaminhamento deve ser uma string.');
  }
  if (typeof obj.dadosFaltantes !== 'boolean') {
    throw new ErroAnaliseInvalida('O campo dadosFaltantes deve ser um booleano.');
  }

  return {
    tipoSolicitacao: obj.tipoSolicitacao,
    equipamentoRecurso: obj.equipamentoRecurso,
    descricaoProblema: obj.descricaoProblema,
    informacoesAdicionais: obj.informacoesAdicionais,
    orientacaoColaborador: obj.orientacaoColaborador,
    prioridade: obj.prioridade as AnaliseSolicitacao['prioridade'],
    justificativaPrioridade: obj.justificativaPrioridade,
    encaminhamento: obj.encaminhamento,
    dadosFaltantes: obj.dadosFaltantes,
  };
}
