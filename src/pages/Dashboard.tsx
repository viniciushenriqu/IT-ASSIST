import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Inbox } from 'lucide-react';
import { buscarEstatisticas, listarChamados } from '../services/api';
import { BadgePrioridade, BadgeStatus } from '../components/Badges';
import StatCard from '../components/StatCard';
import BarraHorizontal from '../components/BarraHorizontal';
import type { Chamado } from '../types';

const categorias = ['Hardware', 'Rede', 'Software', 'Impressoras e periféricos', 'Acesso a sistemas', 'E-mail', 'Telefonia', 'Outros'];

export default function Dashboard() {
  const [stats, setStats] = useState<{
    total: number;
    abertos: number;
    emAndamento: number;
    resolvidos: number;
    porCategoria: { rotulo: string; valor: number }[];
    porPrioridade: { rotulo: string; valor: number }[];
  } | null>(null);
  const [recentes, setRecentes] = useState<Chamado[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    async function carregar() {
      try {
        setCarregando(true);
        const [statsData, chamados] = await Promise.all([
          buscarEstatisticas(),
          listarChamados()
        ]);
        setStats(statsData);
        setRecentes(chamados.slice(0, 4));
      } catch (ex) {
        setErro(ex instanceof Error ? ex.message : 'Erro ao carregar dashboard.');
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  if (carregando) {
    return (
      <div className="pagina">
        <h2 className="pagina-titulo">Dashboard</h2>
        <div className="carregando">Carregando...</div>
      </div>
    );
  }

  if (erro) {
    return (
      <div className="pagina">
        <h2 className="pagina-titulo">Dashboard</h2>
        <div className="area-resultado mensagem-erro">
          <span>{erro}</span>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const porCategoria = categorias.map((categoria) => ({
    rotulo: categoria,
    valor: stats.porCategoria.find(c => c.rotulo === categoria)?.valor || 0,
  }));

  const prioridades = ['Alta', 'Média', 'Baixa'];
  const porPrioridade = prioridades.map((prioridade) => ({
    rotulo: prioridade,
    valor: stats.porPrioridade.find(p => p.rotulo === prioridade)?.valor || 0,
  }));

  return (
    <div className="pagina">
      <h2 className="pagina-titulo">Dashboard</h2>
      <div className="grade grade-estatil">
        <StatCard titulo="Total de chamados" valor={stats.total} icone={Inbox} />
        <StatCard titulo="Chamados abertos" valor={stats.abertos} icone={AlertTriangle} />
        <StatCard titulo="Chamados em andamento" valor={stats.emAndamento} icone={Clock} />
        <StatCard titulo="Chamados resolvidos" valor={stats.resolvidos} icone={CheckCircle2} />
      </div>
      <div className="grade grade-dois">
        <section className="card">
          <h3 className="secao-titulo">Chamados por categoria</h3>
          <BarraHorizontal dados={porCategoria} />
        </section>
        <section className="card">
          <h3 className="secao-titulo">Distribuição por prioridade</h3>
          <BarraHorizontal dados={porPrioridade} />
        </section>
      </div>
      <section className="card">
        <h3 className="secao-titulo">Solicitações recentes</h3>
        {recentes.length === 0 ? (
          <p className="area-vazia">Nenhum chamado cadastrado.</p>
        ) : (
          <ul className="lista-solicitacoes">
            {recentes.map((c) => (
              <li key={c.id}>
                <span className="lista-identificador">{c.id}</span>
                <span>{c.categoria}</span>
                <BadgePrioridade prioridade={c.prioridadeDisplay} />
                <BadgeStatus status={c.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}