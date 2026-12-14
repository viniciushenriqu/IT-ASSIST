import { useEffect, useState } from 'react';
import { Eye } from 'lucide-react';
import { listarChamados } from '../services/api';
import { BadgePrioridade, BadgeStatus } from '../components/Badges';
import Modal from '../components/Modal';
import type { Chamado, Prioridade, StatusChamado } from '../types';

type FiltroPrioridade = 'Todas' | Prioridade;
type FiltroStatus = 'Todas' | StatusChamado;

export default function Historico() {
  const [filtroCategoria, setFiltroCategoria] = useState<string>('Todas');
  const [filtroPrioridade, setFiltroPrioridade] = useState<FiltroPrioridade>('Todas');
  const [filtroStatus, setFiltroStatus] = useState<FiltroStatus>('Todas');
  const [chamadoSelecionado, setChamadoSelecionado] = useState<Chamado | null>(null);
  const [chamados, setChamados] = useState<Chamado[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    async function carregar() {
      try {
        setCarregando(true);
        const dados = await listarChamados();
        setChamados(dados);
      } catch (ex) {
        setErro(ex instanceof Error ? ex.message : 'Erro ao carregar solicitações.');
      } finally {
        setCarregando(false);
      }
    }
    carregar();
  }, []);

  const categorias = ['Todas', ...Array.from(new Set(chamados.map((c) => c.categoria)))];

  const linhas = chamados.filter((c) => {
    if (filtroCategoria !== 'Todas' && c.categoria !== filtroCategoria) return false;
    if (filtroPrioridade !== 'Todas' && c.prioridadeDisplay !== filtroPrioridade) return false;
    if (filtroStatus !== 'Todas' && c.status !== filtroStatus) return false;
    return true;
  });

  if (carregando) {
    return (
      <div className="pagina">
        <h2 className="pagina-titulo">Solicitações</h2>
        <div className="carregando">Carregando...</div>
      </div>
    );
  }

  if (erro) {
    return (
      <div className="pagina">
        <h2 className="pagina-titulo">Solicitações</h2>
        <div className="area-resultado mensagem-erro">
          <span>{erro}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="pagina">
      <h2 className="pagina-titulo">Solicitações</h2>
      <div className="filtros">
        <label>
          Categoria
          <select value={filtroCategoria} onChange={(event) => setFiltroCategoria(event.target.value)}>
            {categorias.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label>
          Prioridade
          <select
            value={filtroPrioridade}
            onChange={(event) => setFiltroPrioridade(event.target.value as FiltroPrioridade)}
          >
            <option value="Todas">Todas</option>
            <option value="Alta">Alta</option>
            <option value="Média">Média</option>
            <option value="Baixa">Baixa</option>
          </select>
        </label>
        <label>
          Status
          <select
            value={filtroStatus}
            onChange={(event) => setFiltroStatus(event.target.value as FiltroStatus)}
          >
            <option value="Todas">Todas</option>
            <option value="Aberto">Aberto</option>
            <option value="Em andamento">Em andamento</option>
            <option value="Resolvido">Resolvido</option>
          </select>
        </label>
      </div>
      <div className="card">
        <table className="tabela">
          <thead>
            <tr>
              <th>Número</th>
              <th>Categoria</th>
              <th>Equipamento</th>
              <th>Prioridade</th>
              <th>Data</th>
              <th>Status</th>
              <th>Ação</th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((c) => (
              <tr key={c.id}>
                <td>{c.id}</td>
                <td>{c.categoria}</td>
                <td>{c.equipamento}</td>
                <td>
                  <BadgePrioridade prioridade={c.prioridadeDisplay} />
                </td>
                <td>{c.data}</td>
                <td>
                  <BadgeStatus status={c.status} />
                </td>
                <td>
                  <button type="button" className="botao botao-secundario" onClick={() => setChamadoSelecionado(c)}>
                    <Eye size={14} />
                    Detalhes
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {linhas.length === 0 && !carregando && (
        <p className="area-vazia">Nenhuma solicitação encontrada.</p>
      )}
      <Modal
        aberto={chamadoSelecionado !== null}
        titulo={chamadoSelecionado ? `Detalhes de ${chamadoSelecionado.id}` : ''}
        onFechar={() => setChamadoSelecionado(null)}
      >
        {chamadoSelecionado ? (
          <div className="detalhes-chamado">
            <p>
              <strong>Número:</strong> {chamadoSelecionado.id}
            </p>
            <p>
              <strong>Categoria:</strong> {chamadoSelecionado.categoria}
            </p>
            <p>
              <strong>Equipamento:</strong> {chamadoSelecionado.equipamento}
            </p>
            <p>
              <strong>Prioridade:</strong> <BadgePrioridade prioridade={chamadoSelecionado.prioridadeDisplay} />
            </p>
            <p>
              <strong>Data:</strong> {chamadoSelecionado.data}
            </p>
            <p>
              <strong>Status:</strong> <BadgeStatus status={chamadoSelecionado.status} />
            </p>
            <p>
              <strong>Origem da análise:</strong> {chamadoSelecionado.analiseOrigem === 'gemini' ? 'Gemini' : 'Fallback (regras locais)'}
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}