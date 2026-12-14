import type { Chamado } from '../types';

export const chamados: Chamado[] = [
  { id: 'CDA-001', categoria: 'Hardware', equipamento: 'Notebook F1', prioridade: 'Alta', data: '12/12/2026', status: 'Resolvido' },
  { id: 'CDA-002', categoria: 'Rede', equipamento: 'Switch PoE', prioridade: 'Média', data: '11/12/2026', status: 'Em andamento' },
  { id: 'CDA-003', categoria: 'Software', equipamento: 'Windows 11', prioridade: 'Baixa', data: '10/12/2026', status: 'Aberto' },
  { id: 'CDA-004', categoria: 'Hardware', equipamento: 'Desktop G7', prioridade: 'Alta', data: '09/12/2026', status: 'Em andamento' },
  { id: 'CDA-005', categoria: 'Rede', equipamento: 'Roteador', prioridade: 'Média', data: '08/12/2026', status: 'Resolvido' },
  { id: 'CDA-006', categoria: 'Software', equipamento: 'Pacote Office', prioridade: 'Baixa', data: '07/12/2026', status: 'Aberto' },
  { id: 'CDA-007', categoria: 'Rede', equipamento: 'Access Point', prioridade: 'Média', data: '05/12/2026', status: 'Resolvido' },
];

export const evolucaoAtendimentos: { mes: string; total: number }[] = [
  { mes: 'Jun', total: 3 },
  { mes: 'Jul', total: 5 },
  { mes: 'Ago', total: 4 },
  { mes: 'Set', total: 6 },
  { mes: 'Out', total: 5 },
  { mes: 'Nov', total: 7 },
];
