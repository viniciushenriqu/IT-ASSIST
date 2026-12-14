import { BarChart3, ClipboardList, LayoutDashboard, MessageSquarePlus, Settings } from 'lucide-react';
import type { ComponentType } from 'react';

export type Pagina = 'dashboard' | 'novo-chamado' | 'solicitacoes' | 'relatorios' | 'configuracoes';

interface ItemNav {
  id: Pagina;
  rotulo: string;
  icone: ComponentType<{ size?: number | string; className?: string }>;
}

const itens: ItemNav[] = [
  { id: 'dashboard', rotulo: 'Dashboard', icone: LayoutDashboard },
  { id: 'novo-chamado', rotulo: 'Novo chamado', icone: MessageSquarePlus },
  { id: 'solicitacoes', rotulo: 'Solicitações', icone: ClipboardList },
  { id: 'relatorios', rotulo: 'Relatórios', icone: BarChart3 },
  { id: 'configuracoes', rotulo: 'Configurações', icone: Settings },
];

interface SidebarProps {
  paginaAtual: Pagina;
  onNavegar: (pagina: Pagina) => void;
}

export default function Sidebar({ paginaAtual, onNavegar }: SidebarProps) {
  return (
    <nav className="sidebar">
      <div className="sidebar-marca">
        <span className="sidebar-marca-titulo">IT Assist</span>
        <span className="sidebar-marca-subtitulo">Central Inteligente de Suporte Técnico</span>
      </div>
      <ul className="sidebar-itens">
        {itens.map((item) => {
          const ativo = item.id === paginaAtual;
          const Icone = item.icone;
          return (
            <li key={item.id}>
              <button
                type="button"
                className={ativo ? 'item item-ativo' : 'item'}
                onClick={() => onNavegar(item.id)}
              >
                <Icone size={18} />
                <span>{item.rotulo}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
