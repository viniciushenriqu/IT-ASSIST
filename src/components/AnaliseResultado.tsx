import { AlertTriangle, FileText, Info, LifeBuoy, Monitor, Send, Tag } from 'lucide-react';
import type { AnaliseSolicitacao } from '../types';

interface AnaliseResultadoProps {
  analise: AnaliseSolicitacao;
}

const rotulosPrioridade: Record<AnaliseSolicitacao['prioridade'], string> = {
  baixa: 'Baixa',
  media: 'Média',
  alta: 'Alta',
  critica: 'Crítica',
};

export default function AnaliseResultado({ analise }: AnaliseResultadoProps) {
  return (
    <section className="card analise-resultado">
      <h3 className="secao-titulo">Resultado da análise</h3>
      <ul className="analise-itens">
        <li>
          <Tag size={16} />
          <div>
            <strong>Tipo de solicitação:</strong> {analise.tipoSolicitacao}
          </div>
        </li>
        <li>
          <Monitor size={16} />
          <div>
            <strong>Equipamento ou recurso envolvido:</strong> {analise.equipamentoRecurso || 'Não identificado'}
          </div>
        </li>
        <li>
          <FileText size={16} />
          <div>
            <strong>Descrição do problema:</strong> {analise.descricaoProblema}
          </div>
        </li>
        <li>
          <Info size={16} />
          <div>
            <strong>Informações adicionais necessárias:</strong> {analise.informacoesAdicionais.join('; ') || 'Nenhuma'}
          </div>
        </li>
        <li>
          <LifeBuoy size={16} />
          <div>
            <strong>Orientação básica ao colaborador:</strong> {analise.orientacaoColaborador.join('; ') || 'Nenhuma'}
          </div>
        </li>
        <li>
          <AlertTriangle size={16} />
          <div>
            <strong>Prioridade sugerida e justificativa:</strong> {rotulosPrioridade[analise.prioridade]} — {analise.justificativaPrioridade}
          </div>
        </li>
        <li>
          <Send size={16} />
          <div>
            <strong>Encaminhamento recomendado:</strong> {analise.encaminhamento}
          </div>
        </li>
      </ul>
      {analise.dadosFaltantes ? (
        <p className="analise-faltantes">Dados faltantes: sim, o colaborador precisa complementar informaões.</p>
      ) : null}
    </section>
  );
}
