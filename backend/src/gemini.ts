import { GoogleGenAI } from '@google/genai';
import type { AnaliseSolicitacao } from './types.js';
import { validarAnalise, ErroAnaliseInvalida } from './analiseValidator.js';
import { ErroIA } from './erroIA.js';

const MODEL_PADRAO = 'gemini-3.8-flash';
const TIMEOUT_MS = 30000;
const MAX_RETRIES = 1;
const BASE_RETRY_DELAY_MS = 1000;

const SYSTEM_PROMPT = `Você é o Assistente Inteligente de Primeiro Atendimento de TI de um escritório contábil. Sua função é interpretar relatos de colaboradores, estruturar chamados de suporte de forma precisa, orientar verificações básicas e seguras e encaminhar para a equipe técnica responsável.

REGRAS DE PRIORIDADE PARA ESCRITÓRIO CONTÁBIL:
- ALTA: impede o colaborador de trabalhar, acessar sistemas contábeis/fiscais, emitir documentos/guias ou afeta múltiplos usuários/setores, especialmente próximo a prazos contábeis.
- MÉDIA: prejudica parcialmente o trabalho ou envolve equipamento/recurso sem imagem, lentidão ou falha intermitente com possível contorno temporário, mas exige atenção no dia para não travar a rotina do colaborador.
- BAIXA: dúvidas gerais, solicitações simples sem bloqueio imediato ou ajustes não urgentes que não interrompem o expediente.

ATENÇÃO ESPECIAL PARA MONITOR SEM IMAGEM:
- Quando o computador está ligado mas o monitor não apresenta imagem, NÃO classifique como "Baixa" por padrão; avalie como "Média" ou "Alta" (por bloquear a visualização da estação de trabalho durante o expediente).
- Nunca sugira "testar em outro dispositivo ou rede" para um problema de monitor sem imagem; foque em verificações externas seguras (cabo de vídeo visível, cabo de energia, botão/LED do monitor) sem abrir gabinetes ou equipamentos.
- Nunca marque "Informações adicionais necessárias" como "Nenhuma" quando faltarem dados básicos (ex.: modelo/patrimônio do equipamento, tipo de cabo, se o LED do monitor está aceso ou piscando, ou se há outro monitor no posto).

REGRAS DE SEGURANÇA E PRECISÃO:
- Nunca peça ou compartilhe senhas.
- Nunca altere acessos/permissões nem oriente abertura física de equipamentos.
- Nunca invente informações; quando um dado não for informado pelo colaborador, deixe explícito que falta essa informação.

RESPONDA SEMPRE NESTE FORMATO:
- Tipo de solicitação:
- Equipamento ou recurso envolvido:
- Descrição do problema:
- Informações adicionais necessárias:
- Orientação básica ao colaborador:
- Prioridade sugerida e justificativa:
- Encaminhamento recomendado:

Categorias válidas: Hardware, Software, Rede e Internet, Impressoras e periféricos, Acesso a sistemas, E-mail, Telefonia, Outros.
Equipamentos válidos: Computador, Monitor, Teclado, Mouse, Impressora, Roteador, Rede Wi-Fi, Cabo de rede, Sistema contábil, E-mail corporativo, Outros.

Responda APENAS com JSON válido, sem texto extra, sem markdown.
Campos obrigatórios:
{
  "tipoSolicitacao": "categoria da lista",
  "equipamentoRecurso": "equipamento ou string vazia",
  "descricaoProblema": "resumo objetivo",
  "informacoesAdicionais": ["lista de strings"],
  "orientacaoColaborador": ["lista de strings"],
  "prioridade": "baixa|media|alta|critica",
  "justificativaPrioridade": "motivo",
  "encaminhamento": "equipe responsável",
  "dadosFaltantes": boolean
}
Se faltar informação para classificar, preencha "informacoesAdicionais" e "dadosFaltantes": true. Não atribua gravidade sem fundamento.`;

const PALAVRAS_CHAVE: Record<string, string[]> = {
  'Hardware': ['computador', 'notebook', 'desktop', 'monitor', 'teclado', 'mouse', 'impressora', 'cpu', 'memoria', 'hd', 'ssd', 'placa', 'fonte', 'gabinete', 'periferico'],
  'Software': ['windows', 'office', 'excel', 'word', 'outlook', 'navegador', 'chrome', 'firefox', 'edge', 'atualizacao', 'instalar', 'desinstalar', 'erro', 'bug', 'travou', 'fechou', 'licenca', 'ativacao'],
  'Rede e Internet': ['internet', 'wifi', 'wi-fi', 'rede', 'conexao', 'lento', 'caiu', 'nao conecta', 'sem sinal', 'roteador', 'modem', 'cabo', 'ip', 'dns', 'proxy', 'vpn', 'firewall', 'acesso remoto'],
  'Impressoras e periféricos': ['impressora', 'imprimir', 'papel', 'toner', 'tinta', 'atasco', 'scanner', 'webcam', 'headset', 'microfone', 'audio', 'som'],
  'Acesso a sistemas': ['sistema', 'acesso', 'login', 'senha', 'usuario', 'bloqueado', 'liberar', 'permissao', 'contabil', 'erp', 'crm', 'intranet', 'portal'],
  'E-mail': ['email', 'e-mail', 'outlook', 'exchange', 'caixa', 'entrada', 'saida', 'anexo', 'spam', 'phishing', 'assinatura', 'regras'],
  'Telefonia': ['telefone', 'ramal', 'pabx', 'voip', 'ligaçao', 'celular', 'correio de voz', 'conferencia'],
  'Outros': []
};

const EQUIPAMENTOS_CHAVE: Record<string, string[]> = {
  'Computador': ['computador', 'pc', 'desktop', 'notebook', 'laptop', 'workstation'],
  'Monitor': ['monitor', 'tela', 'display'],
  'Teclado': ['teclado', 'keyboard'],
  'Mouse': ['mouse', 'rato'],
  'Impressora': ['impressora', 'printer'],
  'Roteador': ['roteador', 'router'],
  'Rede Wi-Fi': ['wifi', 'wi-fi', 'wireless', 'rede sem fio'],
  'Cabo de rede': ['cabo', 'cable', 'ethernet', 'rj45'],
  'Sistema contábil': ['sistema contabil', 'erp', 'contabil', 'contabilidade'],
  'E-mail corporativo': ['email corporativo', 'e-mail corporativo', 'outlook', 'exchange'],
};

function analiseFallback(descricao: string): AnaliseSolicitacao {
  const texto = descricao.toLowerCase();
  
  let tipoSolicitacao = 'Outros';
  let maxMatches = 0;
  for (const [categoria, palavras] of Object.entries(PALAVRAS_CHAVE)) {
    const matches = palavras.filter(p => texto.includes(p)).length;
    if (matches > maxMatches) {
      maxMatches = matches;
      tipoSolicitacao = categoria;
    }
  }

  let equipamentoRecurso = '';
  for (const [equipamento, palavras] of Object.entries(EQUIPAMENTOS_CHAVE)) {
    if (palavras.some(p => texto.includes(p))) {
      equipamentoRecurso = equipamento;
      break;
    }
  }

  let prioridade: AnaliseSolicitacao['prioridade'] = 'baixa';
  const textoLower = descricao.toLowerCase();
  const impedeTrabalho = textoLower.includes('nao funciona') || textoLower.includes('não funciona') || 
                         textoLower.includes('parou') || textoLower.includes('sem imagem') || 
                         textoLower.includes('nao liga') || textoLower.includes('não liga') ||
                         textoLower.includes('travou') || textoLower.includes('impede') ||
                         textoLower.includes('nao consigo') || textoLower.includes('não consigo');
  const multiploUsuarios = textoLower.includes('todos') || textoLower.includes('geral') || 
                           textoLower.includes('varios') || textoLower.includes('vários') ||
                           textoLower.includes('equipe') || textoLower.includes('setor');
  const urgenciaAlta = textoLower.includes('critic') || textoLower.includes('urgent') || 
                       textoLower.includes('producao') || textoLower.includes('produção');

  if (urgenciaAlta || multiploUsuarios) {
    prioridade = 'critica';
  } else if (impedeTrabalho || textoLower.includes('importante') || textoLower.includes('preciso')) {
    prioridade = 'alta';
  } else if (textoLower.includes('lento') || textoLower.includes('dificuldade') || 
             textoLower.includes('problema') || textoLower.includes('erro')) {
    prioridade = 'media';
  }

  const informacoesAdicionais: string[] = [];
  const orientacaoColaborador: string[] = [];

  // Hardware - Monitor sem imagem / equipamentos
  if (tipoSolicitacao === 'Hardware') {
    if (!equipamentoRecurso || equipamentoRecurso === 'Computador' || equipamentoRecurso === 'Monitor') {
      informacoesAdicionais.push('Qual o número de patrimônio do equipamento?');
      informacoesAdicionais.push('Qual cabo de vídeo está sendo utilizado (HDMI, VGA, DisplayPort)?');
      informacoesAdicionais.push('O LED do monitor está aceso? Se sim, qual a cor?');
    }
    if (!equipamentoRecurso) informacoesAdicionais.push('Qual equipamento ou recurso está envolvido?');
    
    orientacaoColaborador.push('Verifique se o cabo de vídeo está bem conectado nas duas pontas.');
    orientacaoColaborador.push('Teste com outro cabo de vídeo se disponível.');
    orientacaoColaborador.push('Verifique se o monitor está ligado na tomada e o LED indica energia.');
    orientacaoColaborador.push('Não abra o equipamento nem realize procedimentos elétricos.');
  }
  // Software
  else if (tipoSolicitacao === 'Software') {
    if (!equipamentoRecurso) informacoesAdicionais.push('Qual software ou aplicativo apresenta o problema?');
    informacoesAdicionais.push('Qual a mensagem de erro exata exibida?');
    informacoesAdicionais.push('O problema ocorre em outros computadores?');
    
    orientacaoColaborador.push('Reinicie o aplicativo e teste novamente.');
    orientacaoColaborador.push('Verifique se há atualizações pendentes do software.');
    orientacaoColaborador.push('Não desinstale ou reinstale softwares corporativos sem orientação da TI.');
  }
  // Rede e Internet
  else if (tipoSolicitacao === 'Rede e Internet') {
    informacoesAdicionais.push('A conexão cai completamente ou fica apenas lenta?');
    informacoesAdicionais.push('Outros dispositivos na mesma rede têm o mesmo problema?');
    informacoesAdicionais.push('Está usando cabo de rede ou Wi-Fi?');
    
    orientacaoColaborador.push('Reinicie o roteador/modem se possível.');
    orientacaoColaborador.push('Verifique se o cabo de rede está bem conectado.');
    orientacaoColaborador.push('Teste acessar sites diferentes para isolar o problema.');
  }
  // Impressoras e periféricos
  else if (tipoSolicitacao === 'Impressoras e periféricos') {
    if (!equipamentoRecurso) informacoesAdicionais.push('Qual o modelo da impressora/periférico?');
    informacoesAdicionais.push('Há mensagem de erro no painel da impressora?');
    informacoesAdicionais.push('O equipamento está conectado via USB, rede ou Wi-Fi?');
    
    orientacaoColaborador.push('Verifique se há papel e toner/tinta suficientes.');
    orientacaoColaborador.push('Reinicie a impressora (desligue da tomada por 30s).');
    orientacaoColaborador.push('Verifique a fila de impressão no computador.');
  }
  // Acesso a sistemas
  else if (tipoSolicitacao === 'Acesso a sistemas') {
    informacoesAdicionais.push('Qual sistema específico (ERP, CRM, portal, intranet)?');
    informacoesAdicionais.push('Apresenta mensagem de erro? Qual o texto exato?');
    informacoesAdicionais.push('O usuário consegue acessar outros sistemas?');
    
    orientacaoColaborador.push('Verifique se o nome de usuário está correto.');
    orientacaoColaborador.push('Tente limpar o cache do navegador ou usar modo anônimo.');
    orientacaoColaborador.push('Nunca compartilhe senhas ou códigos de autenticação.');
    orientacaoColaborador.push('Não altere permissões ou configurações de acesso por conta própria.');
  }
  // E-mail
  else if (tipoSolicitacao === 'E-mail') {
    informacoesAdicionais.push('O problema é no envio, recebimento ou ambos?');
    informacoesAdicionais.push('Há mensagem de erro (bounce, undeliverable, etc)?');
    
    orientacaoColaborador.push('Verifique a conexão com internet.');
    orientacaoColaborador.push('Tente acessar o e-mail pelo navegador (webmail).');
    orientacaoColaborador.push('Não clique em links suspeitos nem forneça credenciais.');
  }
  // Telefonia
  else if (tipoSolicitacao === 'Telefonia') {
    informacoesAdicionais.push('É ramal fixo, celular corporativo ou softphone?');
    informacoesAdicionais.push('O problema é em chamadas internas, externas ou ambas?');
    
    orientacaoColaborador.push('Verifique se o aparelho está registrado na base/servidor.');
    orientacaoColaborador.push('Teste com outro ramal ou dispositivo se possível.');
  }
  // Outros
  else {
    if (!equipamentoRecurso) informacoesAdicionais.push('Qual equipamento ou recurso está envolvido?');
    informacoesAdicionais.push('Descreva o problema com mais detalhes.');
    
    orientacaoColaborador.push('Reinicie o equipamento e verifique as conexões físicas.');
    orientacaoColaborador.push('Anote mensagens de erro exatas, se houver.');
  }

  const justificativaPrioridade = prioridade === 'critica' 
    ? 'Problema afeta serviços essenciais ou múltiplos colaboradores no escritório contábil.'
    : prioridade === 'alta'
    ? 'Impede o colaborador de realizar atividades importantes.'
    : prioridade === 'media'
    ? 'Prejudica parcialmente o trabalho, mas permite continuidade.'
    : 'Dúvida ou solicitação simples sem impacto imediato.';

  const encaminhamento = tipoSolicitacao === 'Hardware' ? 'Equipe de Hardware'
    : tipoSolicitacao === 'Software' ? 'Equipe de Software'
    : tipoSolicitacao === 'Rede e Internet' ? 'Equipe de Infraestrutura/Redes'
    : tipoSolicitacao === 'Impressoras e periféricos' ? 'Equipe de Hardware/Suporte'
    : tipoSolicitacao === 'Acesso a sistemas' ? 'Equipe de Sistemas/Segurança da Informação'
    : tipoSolicitacao === 'E-mail' ? 'Equipe de Infraestrutura/E-mail'
    : tipoSolicitacao === 'Telefonia' ? 'Equipe de Telecom'
    : 'Equipe de Suporte TI';

  const dadosFaltantes = informacoesAdicionais.length > 0;

  return {
    tipoSolicitacao,
    equipamentoRecurso: equipamentoRecurso || 'Não identificado',
    descricaoProblema: descricao.slice(0, 200),
    informacoesAdicionais,
    orientacaoColaborador,
    prioridade,
    justificativaPrioridade,
    encaminhamento,
    dadosFaltantes
  };
}

let client: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  if (client) {
    return client;
  }
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  client = new GoogleGenAI({ apiKey });
  return client;
}

export function getGeminiModel(): string {
  return process.env.GEMINI_MODEL || MODEL_PADRAO;
}

function extrairJson(texto: string): unknown {
  let textoLimpo = texto.trim();
  if (textoLimpo.startsWith('```')) {
    const inicio = textoLimpo.indexOf('{');
    const fim = textoLimpo.lastIndexOf('}');
    if (inicio !== -1 && fim !== -1 && fim > inicio) {
      textoLimpo = textoLimpo.slice(inicio, fim + 1);
    }
  }
  return JSON.parse(textoLimpo);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function analisarSolicitacaoIA(descricao: string): Promise<AnaliseSolicitacao> {
  const cliente = getGeminiClient();
  if (!cliente) {
    return analiseFallback(descricao);
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const response = await cliente.models.generateContent({
        model: getGeminiModel(),
        contents: [{ role: 'user', parts: [{ text: descricao }] }],
        config: {
          systemInstruction: SYSTEM_PROMPT,
          abortSignal: controller.signal,
          responseMimeType: 'application/json',
          temperature: 0.1,
          maxOutputTokens: 1024,
        },
      });

      const texto = response.text;
      if (!texto || texto.trim() === '') {
        throw new ErroIA('A IA retornou uma resposta vazia.', 502);
      }

      let dados: unknown;
      try {
        dados = extrairJson(texto);
      } catch {
        throw new ErroIA('A resposta da IA não é um JSON válido.', 502);
      }

      try {
        return validarAnalise(dados);
      } catch (ex) {
        if (ex instanceof ErroAnaliseInvalida) {
          throw new ErroIA('A resposta da IA não corresponde ao formato esperado.', 502);
        }
        throw ex;
      }
    } catch (ex) {
      if (ex instanceof ErroIA) throw ex;
      if (ex instanceof Error && ex.name === 'AbortError') {
        throw new ErroIA('A análise excedeu o tempo limite.', 503);
      }
      const status = (ex as { status?: unknown }).status;
      if (typeof status === 'number') {
        if (status === 429) throw new ErroIA('Limite de requisições atingido (HTTP 429).', 429);
        throw new ErroIA(`Erro ao consultar a Gemini (HTTP ${status}).`, 502);
      }
      throw new ErroIA('Serviço de IA indisponível ou timeout.', 503);
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (ex) {
    if (ex instanceof ErroIA && (ex.status === 503 || ex.status === 502 || ex.status === 500 || ex.status === 429)) {
      return analiseFallback(descricao);
    }
    throw ex;
  }
}
