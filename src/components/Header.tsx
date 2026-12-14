import { User } from 'lucide-react';

export default function Header() {
  return (
    <header className="cabecalho">
      <div className="cabecalho-titulo">
        <h1>IT Assist</h1>
        <p>Central Inteligente de Suporte Técnico</p>
      </div>
      <div className="cabecalho-dados">
        <span className="indicador-servico">
          <span className="ponto-indicador" />
          Operacional
        </span>
        <span className="identificacao-usuario">
          <User size={16} />
          Ana Souza
        </span>
      </div>
    </header>
  );
}
