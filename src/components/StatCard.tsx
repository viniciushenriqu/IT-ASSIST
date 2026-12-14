import type { ComponentType } from 'react';

interface StatCardProps {
  titulo: string;
  valor: string | number;
  detalhe?: string;
  icone: ComponentType<{ size?: number | string; className?: string }>;
}

export default function StatCard({ titulo, valor, detalhe, icone: Icone }: StatCardProps) {
  return (
    <div className="card estatil">
      <div className="estatil-icone">
        <Icone size={22} />
      </div>
      <div className="estatil-conteudo">
        <p className="estatil-titulo">{titulo}</p>
        <p className="estatil-valor">{valor}</p>
        {detalhe ? <p className="estatil-detalhe">{detalhe}</p> : null}
      </div>
    </div>
  );
}
