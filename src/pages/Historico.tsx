import { useState } from 'react';
import { Eye } from 'lucide-react';
import { chamados } from '../services/dadosDemonstrativos';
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

  const categorias = ['Todas', ...Array.from(new Set(chamados.map((c) => c.categoria)))];

  const linhas = chamados.filter((c) => {
    if (filtroCategoria !== 'Todas' && c.categoria !== filtroCategoria) return false;
    if (filtroPrioridade !== 'Todas' && c.prioridade !== filtroPrioridade) return false;
    if (filtroStatus !== 'Todas' && c.status !== filtroStatus) return false;
    return true;
  });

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
                  <BadgePrioridade prioridade={c.prioridade} />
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
              <strong>Prioridade:</strong> <BadgePrioridade prioridade={chamadoSelecionado.prioridade} />
            </p>
            <p>
              <strong>Data:</strong> {chamadoSelecionado.data}
            </p>
            <p>
              <strong>Status:</strong> <BadgeStatus status={chamadoSelecionado.status} />
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
