import type { Prioridade, StatusChamado } from '../types';

const estilosStatus: Record<StatusChamado, string> = {
  Aberto: 'badge badge-aberto',
  'Em andamento': 'badge badge-andamento',
  Resolvido: 'badge badge-resolvido',
};

const estilosPrioridade: Record<Prioridade, string> = {
  Alta: 'badge badge-alta',
  Média: 'badge badge-media',
  Baixa: 'badge badge-baixa',
};

interface BadgeStatusProps {
  status: StatusChamado;
}

export function BadgeStatus({ status }: BadgeStatusProps) {
  return <span className={estilosStatus[status]}>{status}</span>;
}

interface BadgePrioridadeProps {
  prioridade: Prioridade;
}

export function BadgePrioridade({ prioridade }: BadgePrioridadeProps) {
  return <span className={estilosPrioridade[prioridade]}>{prioridade}</span>;
}
