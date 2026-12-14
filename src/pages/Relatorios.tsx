import { chamados, evolucaoAtendimentos } from '../services/dadosDemonstrativos';
import BarraHorizontal from '../components/BarraHorizontal';

const categorias = ['Hardware', 'Rede', 'Software'];
const prioridades = ['Alta', 'Média', 'Baixa'];

export default function Relatorios() {
  const total = chamados.length;
  const resolvidos = chamados.filter((c) => c.status === 'Resolvido').length;
  const percentual = total > 0 ? Math.round((resolvidos / total) * 100) : 0;

  const porCategoria = categorias.map((categoria) => ({
    rotulo: categoria,
    valor: chamados.filter((c) => c.categoria === categoria).length,
  }));

  const porPrioridade = prioridades.map((prioridade) => ({
    rotulo: prioridade,
    valor: chamados.filter((c) => c.prioridade === prioridade).length,
  }));

  const evolucao = evolucaoAtendimentos.map((item) => ({ rotulo: item.mes, valor: item.total }));

  return (
    <div className="pagina">
      <h2 className="pagina-titulo">Relatórios</h2>
      <div className="grade grade-dois">
        <section className="card">
          <h3 className="secao-titulo">Quantidade por categoria</h3>
          <BarraHorizontal dados={porCategoria} />
        </section>
        <section className="card">
          <h3 className="secao-titulo">Quantidade por prioridade</h3>
          <BarraHorizontal dados={porPrioridade} />
        </section>
      </div>
      <section className="card">
        <h3 className="secao-titulo">Percentual de chamados resolvidos</h3>
        <p>
          {resolvidos} de {total} chamados ({percentual}%)
        </p>
        <div className="barra-traco">
          <div className="barra-preenchimento barra-progresso" style={{ width: `${percentual}%` }} />
        </div>
      </section>
      <section className="card">
        <h3 className="secao-titulo">Evolução dos atendimentos</h3>
        <BarraHorizontal dados={evolucao} />
      </section>
    </div>
  );
}
