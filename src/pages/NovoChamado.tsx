import { useState } from 'react';
import type { FormEvent } from 'react';
import { AlertCircle, Loader2, Send, CheckCircle2 } from 'lucide-react';
import { analisarSolicitacao, criarChamado } from '../services/api';
import type { AnaliseSolicitacao, DadosAnalise, ChamadoInput } from '../types';
import AnaliseResultado from '../components/AnaliseResultado';

type Estado = 'idle' | 'analisando' | 'analisado' | 'enviando' | 'enviado' | 'erro';

export default function NovoChamado() {
  const [problema, setProblema] = useState('');
  const [estado, setEstado] = useState<Estado>('idle');
  const [erro, setErro] = useState<string | null>(null);
  const [analise, setAnalise] = useState<AnaliseSolicitacao | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function handleAnalisar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (problema.trim() === '') {
      setErro('Informe a descrição do problema.');
      setEstado('erro');
      return;
    }
    setErro(null);
    setEstado('analisando');
    try {
      const dados: DadosAnalise = { descricao: problema.trim() };
      const resultado = await analisarSolicitacao(dados);
      setAnalise(resultado);
      setEstado('analisado');
    } catch (ex) {
      setErro(ex instanceof Error ? ex.message : 'Erro desconhecido ao analisar a solicitação.');
      setEstado('erro');
    }
  }

  async function handleEnviar() {
    if (!analise) return;
    setEnviando(true);
    setErro(null);
      try {
        const chamado: ChamadoInput = {
          descricao: problema.trim(),
          tipoSolicitacao: analise.tipoSolicitacao,
          equipamentoRecurso: analise.equipamentoRecurso,
          descricaoProblema: analise.descricaoProblema,
          informacoesAdicionais: analise.informacoesAdicionais,
          orientacaoColaborador: analise.orientacaoColaborador,
          prioridade: analise.prioridade,
          justificativaPrioridade: analise.justificativaPrioridade,
          encaminhamento: analise.encaminhamento,
          dadosFaltantes: analise.dadosFaltantes,
          analiseOrigem: analise.analiseOrigem || 'gemini'
        };
        await criarChamado(chamado);
        setEstado('enviado');
      setProblema('');
      setAnalise(null);
      setTimeout(() => setEstado('idle'), 3000);
    } catch (ex) {
      setErro(ex instanceof Error ? ex.message : 'Erro ao enviar chamado.');
      setEstado('erro');
    } finally {
      setEnviando(false);
    }
  }

  function handleNovaAnalise() {
    setEstado('idle');
    setAnalise(null);
    setErro(null);
  }

  return (
    <div className="pagina">
      <h2 className="pagina-titulo">Novo chamado</h2>
      <form className="formulario" onSubmit={handleAnalisar}>
        <div className="campo">
          <label htmlFor="problema">Descreva o problema</label>
          <textarea
            id="problema"
            value={problema}
            onChange={(event) => setProblema(event.target.value)}
            placeholder="Ex.: Não consigo acessar a rede Wi-Fi no laboratório 2."
            rows={5}
            disabled={estado !== 'idle' && estado !== 'erro'}
          />
        </div>
        <button 
          type="submit" 
          className="botao botao-primario" 
          disabled={estado === 'analisando' || problema.trim() === ''}
        >
          {estado === 'analisando' ? 'Analisando...' : 'Analisar solicitação'}
        </button>
      </form>

      {estado === 'analisando' ? (
        <div className="area-resultado carregando" role="status">
          <Loader2 size={20} className="spin" />
          <span>Enviando solicitação para análise...</span>
        </div>
      ) : null}

      {estado === 'analisado' && analise ? (
        <>
          <AnaliseResultado analise={analise} />
          <div className="acoes-resultado">
            <button 
              type="button" 
              className="botao botao-primario" 
              onClick={handleEnviar}
              disabled={enviando}
            >
              {enviando ? (
                <>
                  <Loader2 size={16} className="spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Send size={16} />
                  Enviar chamado
                </>
              )}
            </button>
            <button 
              type="button" 
              className="botao botao-secundario" 
              onClick={handleNovaAnalise}
            >
              Nova análise
            </button>
          </div>
        </>
      ) : null}

      {estado === 'enviado' ? (
        <div className="area-resultado sucesso" role="status">
          <CheckCircle2 size={24} />
          <span>Chamado enviado com sucesso! Redirecionando...</span>
        </div>
      ) : null}

      {estado === 'erro' && erro ? (
        <div className="area-resultado mensagem-erro" role="alert">
          <AlertCircle size={20} />
          <span>{erro}</span>
        </div>
      ) : null}

      {estado === 'idle' ? (
        <p className="area-resultado area-vazia">
          Preencha o problema e clique em “Analisar solicitação” para receber a análise da solicitação.
        </p>
      ) : null}
    </div>
  );
}