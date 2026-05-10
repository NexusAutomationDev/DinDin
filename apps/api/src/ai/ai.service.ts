import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { readFileSync } from 'fs';
import { join } from 'path';
import { PrismaService } from '../prisma/prisma.service';
import { SendMessageDto } from './dto/send-message.dto';
import { QueryMessagesDto } from './dto/query-messages.dto';
import { AiMessage, PaginatedResponse, SendAiMessageResponse } from '@dindin/shared';
import OpenAI from 'openai';

// ─── Tipos das funções disponíveis para a IA ────────────────────────────────

interface CriarMetaArgs {
  titulo: string;
  emoji: string;
  valorAlvo: number;       // em reais (ex: 40000)
  prazoMeses: number;      // quantos meses para atingir
  tipo: 'event' | 'monthly' | 'emergency_fund';
}

interface CriarOrcamentoArgs {
  nomeCategoria: string;
  limiteReais: number;
}

interface DeletarMetaArgs {
  tituloMeta: string; // título da meta a deletar
}

interface DeletarOrcamentoArgs {
  nomeCategoria: string; // categoria do orçamento a remover
}

interface BuscarInternetArgs {
  query: string; // consulta de busca em português
}

interface CriarDividaArgs {
  nome: string;
  emoji: string;
  valorTotal: number;
  taxaJurosMensal: number;
  pagamentoMinimo: number;
  credor?: string;
  diaVencimento: number;
  tipo: 'cartao_credito' | 'emprestimo' | 'cheque_especial' | 'financiamento' | 'outro';
}

interface PagarDividaArgs {
  nomeDivida: string;
  valorPagamento: number;
  data?: string;
  observacao?: string;
}

interface DeletarDividaArgs {
  nomeDivida: string;
}

interface CriarInvestimentoArgs {
  nome: string;
  emoji?: string;
  tipo: 'poupanca' | 'cdb' | 'lci_lca' | 'tesouro_direto' | 'acoes' | 'fii' | 'crypto' | 'previdencia' | 'outro';
  instituicao?: string;
  valorInicial: number;
}

interface RegistrarAporteArgs {
  nomeInvestimento: string;
  tipoMovimento: 'deposit' | 'withdrawal' | 'yield';
  valor: number;
  data?: string;
  observacao?: string;
}

interface DeletarInvestimentoArgs {
  nomeInvestimento: string;
}

interface CriarFonteRendaArgs {
  nome: string;
  emoji?: string;
  tipo: 'salary' | 'freelance' | 'dividends' | 'rent' | 'pension' | 'business' | 'other';
  valorMensal: number;
  frequencia?: 'weekly' | 'biweekly' | 'monthly' | 'yearly' | 'variable';
  metaRenda?: number;
  observacoes?: string;
}

interface DeletarFonteRendaArgs {
  nomeFonte: string;
}

interface AtualizarPlanejamentoArgs {
  idadeAtual?: number;
  idadeAposentadoria?: number;
  rendaMensalDesejada?: number;
  taxaRetornoEsperada?: number;
  taxaInflacao?: number;
}

interface SalvarPerfilArgs {
  profissao?: string;
  empresa?: string;
  vinculoEmpregaticio?: string; // CLT, PJ, MEI, autonomo, empresario, servidor, desempregado
  regimeTributario?: string;    // simples_nacional, lucro_presumido, mei, irpf_autonomo
  faturamentoBrutoMensal?: number;
  rendaBrutaMensal?: number;
  taxaHoraria?: number;
  horasPorDia?: number;
  diasPorMes?: number;
  sonhos?: string;
  anotacoes?: string;
}

interface CriarTransacaoArgs {
  tipo: 'income' | 'expense';
  valorReais: number;        // em reais (ex: 120)
  descricao: string;         // descrição da transação
  nomeCategoria: string;     // nome da categoria
  data?: string;             // YYYY-MM-DD, default hoje
}

interface DeletarTransacaoArgs {
  descricao: string;         // parte da descrição para encontrar
  valorReais?: number;       // valor para ajudar a identificar
  data?: string;             // YYYY-MM-DD para ajudar a identificar
}

interface CalculadoraArgs {
  operacao: 'juros_compostos' | 'juros_simples' | 'prestacao_price' | 'tempo_dobrar' | 'valor_futuro' | 'inflacao_real' | 'percentual';
  parametros: Record<string, number>;
}

// ─── Definições das ferramentas para a OpenAI ────────────────────────────────

const TOOLS: OpenAI.Chat.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'criar_meta',
      description:
        'Cria uma meta de economia ou objetivo financeiro no DinDin (ex: comprar carro, viajar, reserva de emergência). Use quando o usuário quiser planejar economizar para algo específico.',
      parameters: {
        type: 'object',
        properties: {
          titulo: { type: 'string', description: 'Nome da meta (ex: Comprar um carro, Viagem para Europa)' },
          emoji: { type: 'string', description: 'Emoji representativo (ex: 🚗 🏖️ 🏠)' },
          valorAlvo: { type: 'number', description: 'Valor total necessário em reais (ex: 40000)' },
          prazoMeses: { type: 'number', description: 'Quantos meses para atingir a meta (ex: 24)' },
          tipo: {
            type: 'string',
            enum: ['event', 'monthly', 'emergency_fund'],
            description: 'event = objetivo único (carro, viagem), monthly = meta mensal, emergency_fund = reserva de emergência',
          },
        },
        required: ['titulo', 'emoji', 'valorAlvo', 'prazoMeses', 'tipo'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'deletar_meta',
      description: 'Deleta uma meta criada anteriormente. Use quando o usuário pedir para remover, cancelar ou desfazer uma meta.',
      parameters: {
        type: 'object',
        properties: {
          tituloMeta: { type: 'string', description: 'Título da meta a deletar (ex: Comprar um carro)' },
        },
        required: ['tituloMeta'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'deletar_orcamento',
      description: 'Remove o limite de orçamento de uma categoria. Use quando o usuário pedir para remover ou cancelar um orçamento.',
      parameters: {
        type: 'object',
        properties: {
          nomeCategoria: { type: 'string', description: 'Nome da categoria (ex: Alimentação)' },
        },
        required: ['nomeCategoria'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'calculadora_financeira',
      description:
        'Realiza cálculos financeiros precisos: juros compostos, juros simples, parcela Price, tempo para dobrar capital (regra dos 72), valor futuro de aportes mensais, rendimento real descontando inflação, e cálculo de percentuais. Use SEMPRE que precisar apresentar um número financeiro calculado — nunca faça cálculos mentais aproximados.',
      parameters: {
        type: 'object',
        properties: {
          operacao: {
            type: 'string',
            enum: ['juros_compostos', 'juros_simples', 'prestacao_price', 'tempo_dobrar', 'valor_futuro', 'inflacao_real', 'percentual'],
            description:
              'juros_compostos: M = C*(1+i)^n | juros_simples: J = C*i*n | prestacao_price: parcela fixa de financiamento | tempo_dobrar: regra dos 72 (anos = 72/taxa%) | valor_futuro: acúmulo de aportes mensais com juros | inflacao_real: rendimento real = ((1+nominal)/(1+inflacao))-1 | percentual: X% de Y',
          },
          parametros: {
            type: 'object',
            description:
              'Parâmetros conforme a operação. juros_compostos/juros_simples: { capital, taxa_ao_mes, meses }. prestacao_price: { principal, taxa_ao_mes, meses }. tempo_dobrar: { taxa_ao_ano }. valor_futuro: { aporte_mensal, taxa_ao_mes, meses, valor_inicial? }. inflacao_real: { taxa_nominal_ao_ano, inflacao_ao_ano }. percentual: { valor, total }.',
          },
        },
        required: ['operacao', 'parametros'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'buscar_internet',
      description:
        'Busca informações atualizadas na internet. Use quando o usuário perguntar algo que requer dados recentes (cotações, taxas, legislação, notícias financeiras, rendimentos atuais de investimentos, etc.) ou quando você não tiver certeza sobre um dado específico e precisa confirmar.',
      parameters: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'Consulta de busca clara e objetiva (ex: "taxa Selic atual 2025", "rendimento Tesouro Direto hoje", "FIIs mais rentáveis 2025 Brasil")',
          },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'criar_orcamento',
      description:
        'Define ou atualiza um limite de orçamento mensal para uma categoria de gastos (ex: limitar alimentação a R$500/mês). Use quando o usuário quiser controlar gastos em uma categoria.',
      parameters: {
        type: 'object',
        properties: {
          nomeCategoria: {
            type: 'string',
            description: 'Nome da categoria (ex: Alimentação, Transporte, Lazer, Saúde)',
          },
          limiteReais: { type: 'number', description: 'Limite mensal em reais (ex: 500)' },
        },
        required: ['nomeCategoria', 'limiteReais'],
      },
    },
  },
  // ── Dívidas ──────────────────────────────────────────────────────────────
  {
    type: 'function',
    function: {
      name: 'criar_divida',
      description: 'Cadastra uma nova dívida no DinDin (cartão, empréstimo, financiamento, etc). Use SOMENTE após confirmar os detalhes com o usuário.',
      parameters: {
        type: 'object',
        properties: {
          nome: { type: 'string', description: 'Nome da dívida (ex: Cartão Nubank, Empréstimo Caixa)' },
          emoji: { type: 'string', description: 'Emoji representativo (ex: 💳 🏦 🚗)' },
          valorTotal: { type: 'number', description: 'Valor total da dívida em reais' },
          taxaJurosMensal: { type: 'number', description: 'Taxa de juros ao mês em % (ex: 3.5 para 3,5%)' },
          pagamentoMinimo: { type: 'number', description: 'Valor mínimo de pagamento mensal em reais' },
          credor: { type: 'string', description: 'Nome do credor/instituição (ex: Nubank, Caixa)' },
          diaVencimento: { type: 'number', description: 'Dia do mês do vencimento (1-31)' },
          tipo: { type: 'string', enum: ['cartao_credito', 'emprestimo', 'cheque_especial', 'financiamento', 'outro'] },
        },
        required: ['nome', 'emoji', 'valorTotal', 'taxaJurosMensal', 'pagamentoMinimo', 'diaVencimento', 'tipo'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'pagar_divida',
      description: 'Registra um pagamento feito em uma dívida, atualizando o saldo devedor. Use SOMENTE após confirmação.',
      parameters: {
        type: 'object',
        properties: {
          nomeDivida: { type: 'string', description: 'Nome da dívida (ex: Cartão Nubank)' },
          valorPagamento: { type: 'number', description: 'Valor pago em reais' },
          data: { type: 'string', description: 'Data do pagamento YYYY-MM-DD, default hoje' },
          observacao: { type: 'string', description: 'Observação opcional' },
        },
        required: ['nomeDivida', 'valorPagamento'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'deletar_divida',
      description: 'Remove uma dívida do DinDin. Use SOMENTE após confirmação do usuário.',
      parameters: {
        type: 'object',
        properties: {
          nomeDivida: { type: 'string', description: 'Nome da dívida a remover' },
        },
        required: ['nomeDivida'],
      },
    },
  },
  // ── Investimentos ─────────────────────────────────────────────────────────
  {
    type: 'function',
    function: {
      name: 'criar_investimento',
      description: 'Cadastra um novo investimento no DinDin. Use SOMENTE após confirmar os detalhes com o usuário.',
      parameters: {
        type: 'object',
        properties: {
          nome: { type: 'string', description: 'Nome do investimento (ex: Tesouro Selic 2029, CDB Nubank)' },
          emoji: { type: 'string', description: 'Emoji (ex: 📈 💰 🏛️)' },
          tipo: { type: 'string', enum: ['poupanca', 'cdb', 'lci_lca', 'tesouro_direto', 'acoes', 'fii', 'crypto', 'previdencia', 'outro'] },
          instituicao: { type: 'string', description: 'Instituição financeira (ex: Nubank, XP, Rico)' },
          valorInicial: { type: 'number', description: 'Valor inicial aportado em reais' },
        },
        required: ['nome', 'tipo', 'valorInicial'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'registrar_aporte',
      description: 'Registra um aporte, resgate ou rendimento em um investimento existente. Use SOMENTE após confirmação.',
      parameters: {
        type: 'object',
        properties: {
          nomeInvestimento: { type: 'string', description: 'Nome do investimento' },
          tipoMovimento: { type: 'string', enum: ['deposit', 'withdrawal', 'yield'], description: 'deposit = aporte, withdrawal = resgate, yield = rendimento' },
          valor: { type: 'number', description: 'Valor em reais' },
          data: { type: 'string', description: 'Data YYYY-MM-DD, default hoje' },
          observacao: { type: 'string', description: 'Observação opcional' },
        },
        required: ['nomeInvestimento', 'tipoMovimento', 'valor'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'deletar_investimento',
      description: 'Remove um investimento do DinDin. Use SOMENTE após confirmação do usuário.',
      parameters: {
        type: 'object',
        properties: {
          nomeInvestimento: { type: 'string', description: 'Nome do investimento a remover' },
        },
        required: ['nomeInvestimento'],
      },
    },
  },
  // ── Renda ─────────────────────────────────────────────────────────────────
  {
    type: 'function',
    function: {
      name: 'criar_fonte_renda',
      description: 'Cadastra uma fonte de renda no DinDin (salário, freelance, aluguel, etc). Use SOMENTE após confirmação.',
      parameters: {
        type: 'object',
        properties: {
          nome: { type: 'string', description: 'Nome da fonte (ex: Salário CLT, Freela Design)' },
          emoji: { type: 'string', description: 'Emoji (ex: 💼 💻 🏠)' },
          tipo: { type: 'string', enum: ['salary', 'freelance', 'dividends', 'rent', 'pension', 'business', 'other'] },
          valorMensal: { type: 'number', description: 'Valor mensal esperado em reais' },
          frequencia: { type: 'string', enum: ['weekly', 'biweekly', 'monthly', 'yearly', 'variable'], description: 'Frequência do recebimento' },
          metaRenda: { type: 'number', description: 'Meta de renda para esta fonte em reais (opcional)' },
          observacoes: { type: 'string', description: 'Observações opcionais' },
        },
        required: ['nome', 'tipo', 'valorMensal'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'deletar_fonte_renda',
      description: 'Remove uma fonte de renda do DinDin. Use SOMENTE após confirmação do usuário.',
      parameters: {
        type: 'object',
        properties: {
          nomeFonte: { type: 'string', description: 'Nome da fonte de renda a remover' },
        },
        required: ['nomeFonte'],
      },
    },
  },
  // ── Planejamento ──────────────────────────────────────────────────────────
  {
    type: 'function',
    function: {
      name: 'atualizar_planejamento',
      description: 'Atualiza o plano de longo prazo/aposentadoria do usuário. Use após conversar sobre os objetivos e confirmar os dados.',
      parameters: {
        type: 'object',
        properties: {
          idadeAtual: { type: 'number', description: 'Idade atual do usuário' },
          idadeAposentadoria: { type: 'number', description: 'Idade desejada para se aposentar' },
          rendaMensalDesejada: { type: 'number', description: 'Renda mensal desejada na aposentadoria em reais' },
          taxaRetornoEsperada: { type: 'number', description: 'Taxa de retorno esperada ao ano em % (ex: 8 para 8%)' },
          taxaInflacao: { type: 'number', description: 'Inflação esperada ao ano em % (ex: 4 para 4%)' },
        },
        required: [],
      },
    },
  },
  // ── Memória ───────────────────────────────────────────────────────────────
  {
    type: 'function',
    function: {
      name: 'limpar_memoria',
      description: 'Apaga todo o histórico de conversa e o perfil pessoal salvo. Use quando o usuário pedir para esquecer tudo, limpar memória, ou começar do zero. SEMPRE confirme antes de executar.',
      parameters: { type: 'object', properties: {}, required: [] },
    },
  },
  // ── Perfil pessoal ────────────────────────────────────────────────────────
  {
    type: 'function',
    function: {
      name: 'salvar_perfil',
      description:
        'Salva ou atualiza informações pessoais do usuário que a IA aprendeu na conversa: profissão, empresa, renda bruta, taxa horária, horas de trabalho, sonhos e anotações livres. Use sempre que o usuário compartilhar qualquer dado pessoal relevante — não espere confirmação explícita para salvar perfil, apenas registre o que aprendeu.',
      parameters: {
        type: 'object',
        properties: {
          profissao: { type: 'string', description: 'Profissão ou cargo (ex: Desenvolvedor, Professor, Médico)' },
          empresa: { type: 'string', description: 'Empresa ou situação (ex: Freelancer, Google, Servidor público)' },
          rendaBrutaMensal: { type: 'number', description: 'Salário bruto mensal em reais' },
          taxaHoraria: { type: 'number', description: 'Valor da hora de trabalho em reais (para calcular hora extra, freelance, etc)' },
          horasPorDia: { type: 'number', description: 'Horas trabalhadas por dia' },
          diasPorMes: { type: 'number', description: 'Dias úteis trabalhados por mês' },
          sonhos: { type: 'string', description: 'Sonhos e objetivos de vida do usuário (texto livre)' },
          anotacoes: { type: 'string', description: 'Qualquer outra informação pessoal relevante que a IA aprendeu' },
        },
        required: [],
      },
    },
  },
  // ── Transações ────────────────────────────────────────────────────────────
  {
    type: 'function',
    function: {
      name: 'criar_transacao',
      description:
        'Registra uma transação (despesa ou receita) no DinDin. Use SOMENTE após o usuário confirmar explicitamente os detalhes (valor, categoria, descrição). Nunca execute sem confirmação do usuário.',
      parameters: {
        type: 'object',
        properties: {
          tipo: {
            type: 'string',
            enum: ['income', 'expense'],
            description: 'income = receita (ganhou dinheiro), expense = despesa (gastou dinheiro)',
          },
          valorReais: { type: 'number', description: 'Valor em reais (ex: 120.50)' },
          descricao: { type: 'string', description: 'Descrição da transação (ex: Cinema com amigos)' },
          nomeCategoria: { type: 'string', description: 'Nome da categoria (ex: Lazer, Alimentação, Transporte, Saúde, Salário)' },
          data: { type: 'string', description: 'Data no formato YYYY-MM-DD. Se não informado, usa a data de hoje.' },
        },
        required: ['tipo', 'valorReais', 'descricao', 'nomeCategoria'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'deletar_transacao',
      description:
        'Exclui uma transação existente do DinDin. Use SOMENTE após o usuário confirmar explicitamente qual transação deletar. Nunca execute sem confirmação.',
      parameters: {
        type: 'object',
        properties: {
          descricao: { type: 'string', description: 'Parte da descrição da transação a excluir (ex: Cinema)' },
          valorReais: { type: 'number', description: 'Valor em reais para ajudar a identificar a transação correta' },
          data: { type: 'string', description: 'Data no formato YYYY-MM-DD para ajudar a identificar' },
        },
        required: ['descricao'],
      },
    },
  },
];

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly openai: OpenAI;
  private readonly model: string;
  private readonly promptTemplate: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {
    this.openai = new OpenAI({
      apiKey: this.config.get<string>('OPENAI_API_KEY') ?? '',
    });
    this.model = this.config.get<string>('AI_MODEL') ?? 'gpt-4o-mini';
    // Resolve o prompt.xml tentando múltiplos caminhos (robusto para qualquer estrutura de build)
    const cwd = process.cwd(); // sempre apps/api/ quando rodado via nest start
    const candidates = [
      join(cwd, 'src', 'ai', 'prompt.xml'),
      join(cwd, 'dist', 'ai', 'prompt.xml'),
      join(__dirname, 'prompt.xml'),
    ];
    let template = '';
    for (const p of candidates) {
      try {
        template = readFileSync(p, 'utf-8');
        this.logger.log(`Prompt carregado de: ${p}`);
        break;
      } catch { /* tenta próximo */ }
    }
    if (!template) throw new Error(`prompt.xml não encontrado. Tentados: ${candidates.join(', ')}`);
    this.promptTemplate = template;
  }

  // ─── Mensagens ────────────────────────────────────────────────────────────

  async getMessages(
    userId: string,
    query: QueryMessagesDto,
  ): Promise<PaginatedResponse<AiMessage>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 30;
    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      this.prisma.aiMessage.findMany({
        where: { userId, isArchived: false },
        orderBy: { createdAt: 'asc' },
        skip,
        take: limit,
      }),
      this.prisma.aiMessage.count({ where: { userId, isArchived: false } }),
    ]);

    return {
      data: messages.map(this.buildMessageResponse),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async sendMessage(
    userId: string,
    dto: SendMessageDto,
    file?: Express.Multer.File,
  ): Promise<SendAiMessageResponse> {
    const textContent = dto.content?.trim() || '';
    const hasFile = !!file;
    const savedContent = hasFile
      ? textContent ? `${textContent}\n[arquivo: ${file!.originalname}]` : `[arquivo: ${file!.originalname}]`
      : textContent;

    // 1. Salva mensagem do usuário
    const userRecord = await this.prisma.aiMessage.create({
      data: { userId, role: 'user', content: savedContent, isRead: true, trigger: 'user_initiated' },
    });

    // 2. Histórico da conversa ativa (ignora arquivadas — "Nova conversa" reseta o contexto)
    const history = await this.prisma.aiMessage.findMany({
      where: { userId, isArchived: false },
      orderBy: { createdAt: 'asc' },
      take: 40,
    });

    // 3. Contexto financeiro
    const context = await this.buildContext(userId);
    const systemPrompt = this.buildSystemPrompt(context);

    const chatHistory: OpenAI.Chat.ChatCompletionMessageParam[] = history
      .filter((m) => m.id !== userRecord.id)
      .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

    // 4. Monta mensagem do usuário (texto + imagem/doc opcional)
    let userMessage: OpenAI.Chat.ChatCompletionMessageParam;
    if (hasFile) {
      const base64 = file!.buffer.toString('base64');
      const mime = file!.mimetype;
      const isImage = mime.startsWith('image/');
      const isPdf = mime === 'application/pdf';

      if (isImage) {
        userMessage = {
          role: 'user',
          content: [
            ...(textContent ? [{ type: 'text' as const, text: textContent }] : [{ type: 'text' as const, text: 'Analise esta imagem e extraia as informações financeiras relevantes.' }]),
            { type: 'image_url' as const, image_url: { url: `data:${mime};base64,${base64}`, detail: 'high' as const } },
          ],
        };
      } else if (isPdf) {
        // PDFs: envia como texto extraído via base64 file_url (suportado no GPT-4o)
        userMessage = {
          role: 'user',
          content: [
            { type: 'text' as const, text: textContent || 'Analise este documento e extraia as informações financeiras relevantes.' },
            {
               
              type: 'file' as any,
              file: { filename: file!.originalname, file_data: `data:${mime};base64,${base64}` },
            },
          ],
        };
      } else {
        // Outros arquivos de texto: envia conteúdo como texto
        const textDecoded = file!.buffer.toString('utf-8');
        userMessage = {
          role: 'user',
          content: (textContent ? `${textContent}\n\n` : '') + `Arquivo: ${file!.originalname}\n\n${textDecoded}`,
        };
      }
    } else {
      userMessage = { role: 'user', content: textContent };
    }

    // 5. Chama OpenAI com ferramentas disponíveis
    let aiContent = 'Poxa, tive um problema aqui. Tenta de novo em um instante! 😅';

    try {
      this.logger.log(
        `[OpenAI] sendMessage userId=${userId} model=${this.model} historyLen=${chatHistory.length} hasFile=${hasFile}`,
      );
      const completion = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          ...chatHistory,
          userMessage,
        ],
        tools: TOOLS,
        tool_choice: 'auto',
        max_tokens: 1024,
        temperature: 0.7,
      });

      if (completion.usage) {
        this.logger.log(
          `[OpenAI] sendMessage:done userId=${userId} promptTokens=${completion.usage.prompt_tokens} completionTokens=${completion.usage.completion_tokens} totalTokens=${completion.usage.total_tokens}`,
        );
      }

      const choice = completion.choices[0];

      if (choice.finish_reason === 'tool_calls' && choice.message.tool_calls?.length) {
        // 5. IA quer executar uma ação
        aiContent = await this.handleToolCalls(
          userId,
          choice.message,
          systemPrompt,
          chatHistory,
          dto.content ?? '',
        );
      } else {
        aiContent = choice.message?.content ?? aiContent;
      }
    } catch (error) {
      this.logger.error('Erro ao chamar OpenAI', error);
    }

    // 6. Salva resposta da IA
    const assistantRecord = await this.prisma.aiMessage.create({
      data: { userId, role: 'assistant', content: aiContent, isRead: false, trigger: 'user_initiated' },
    });

    return {
      userMessage: this.buildMessageResponse(userRecord),
      assistantMessage: this.buildMessageResponse(assistantRecord),
    };
  }

  async archiveMessages(userId: string): Promise<{ success: boolean }> {
    await this.prisma.aiMessage.updateMany({
      where: { userId, isArchived: false },
      data: { isArchived: true },
    });
    return { success: true };
  }

  async clearMemory(userId: string): Promise<{ success: boolean }> {
    await Promise.all([
      this.prisma.aiMessage.updateMany({
        where: { userId, isArchived: false },
        data: { isArchived: true },
      }),
      this.prisma.userProfile.deleteMany({ where: { userId } }),
    ]);
    return { success: true };
  }

  // ─── Tool calling ─────────────────────────────────────────────────────────

  private async executeToolByName(
    userId: string,
    name: string,
    args: Record<string, unknown>,
  ): Promise<string> {
    if (name === 'criar_meta') {
      return this.executeCriarMeta(userId, args as unknown as CriarMetaArgs);
    } else if (name === 'criar_orcamento') {
      return this.executeCriarOrcamento(userId, args as unknown as CriarOrcamentoArgs);
    } else if (name === 'deletar_meta') {
      return this.executeDeletarMeta(userId, args as unknown as DeletarMetaArgs);
    } else if (name === 'deletar_orcamento') {
      return this.executeDeletarOrcamento(userId, args as unknown as DeletarOrcamentoArgs);
    } else if (name === 'buscar_internet') {
      return this.executeBuscarInternet(args as unknown as BuscarInternetArgs);
    } else if (name === 'calculadora_financeira') {
      return this.executeCalculadora(args as unknown as CalculadoraArgs);
    } else if (name === 'criar_transacao') {
      return this.executeCriarTransacao(userId, args as unknown as CriarTransacaoArgs);
    } else if (name === 'deletar_transacao') {
      return this.executeDeletarTransacao(userId, args as unknown as DeletarTransacaoArgs);
    } else if (name === 'criar_divida') {
      return this.executeCriarDivida(userId, args as unknown as CriarDividaArgs);
    } else if (name === 'pagar_divida') {
      return this.executePagarDivida(userId, args as unknown as PagarDividaArgs);
    } else if (name === 'deletar_divida') {
      return this.executeDeletarDivida(userId, args as unknown as DeletarDividaArgs);
    } else if (name === 'criar_investimento') {
      return this.executeCriarInvestimento(userId, args as unknown as CriarInvestimentoArgs);
    } else if (name === 'registrar_aporte') {
      return this.executeRegistrarAporte(userId, args as unknown as RegistrarAporteArgs);
    } else if (name === 'deletar_investimento') {
      return this.executeDeletarInvestimento(userId, args as unknown as DeletarInvestimentoArgs);
    } else if (name === 'criar_fonte_renda') {
      return this.executeCriarFonteRenda(userId, args as unknown as CriarFonteRendaArgs);
    } else if (name === 'deletar_fonte_renda') {
      return this.executeDeletarFonteRenda(userId, args as unknown as DeletarFonteRendaArgs);
    } else if (name === 'atualizar_planejamento') {
      return this.executeAtualizarPlanejamento(userId, args as unknown as AtualizarPlanejamentoArgs);
    } else if (name === 'limpar_memoria') {
      await this.clearMemory(userId);
      return JSON.stringify({ sucesso: true, mensagem: 'Memória e histórico apagados.' });
    } else if (name === 'salvar_perfil') {
      return this.executeSalvarPerfil(userId, args as unknown as SalvarPerfilArgs);
    } else {
      return 'Função não reconhecida.';
    }
  }

  private async handleToolCalls(
    userId: string,
    assistantMessage: OpenAI.Chat.ChatCompletionMessage,
    systemPrompt: string,
    chatHistory: OpenAI.Chat.ChatCompletionMessageParam[],
    userContent: string,
  ): Promise<string> {
    const toolResults: OpenAI.Chat.ChatCompletionToolMessageParam[] = [];

    for (const toolCall of assistantMessage.tool_calls ?? []) {
      if (toolCall.type !== 'function') continue;
       
      const fn = (toolCall as any).function as { name: string; arguments: string };
      let result: string;
      try {
        const args = JSON.parse(fn.arguments) as Record<string, unknown>;
        result = await this.executeToolByName(userId, fn.name, args);
      } catch (err) {
        result = `Erro ao executar: ${String(err)}`;
        this.logger.error(`Tool call error: ${fn.name}`, err);
      }

      toolResults.push({
        role: 'tool',
        tool_call_id: toolCall.id,
        content: result,
      });
    }

    this.logger.log(
      `[OpenAI] handleToolCalls:followup userId=${userId} historyLen=${chatHistory.length} toolResults=${toolResults.length}`,
    );
    // Re-chama a OpenAI com o resultado da ação para gerar a resposta final ao usuário
    const followUp = await this.openai.chat.completions.create({
      model: this.model,
      messages: [
        { role: 'system', content: systemPrompt },
        ...chatHistory,
        { role: 'user', content: userContent },
        assistantMessage,
        ...toolResults,
      ],
      max_tokens: 1024,
      temperature: 0.7,
    });

    if (followUp.usage) {
      this.logger.log(
        `[OpenAI] handleToolCalls:followup:done userId=${userId} promptTokens=${followUp.usage.prompt_tokens} completionTokens=${followUp.usage.completion_tokens} totalTokens=${followUp.usage.total_tokens}`,
      );
    }

    return followUp.choices[0]?.message?.content ?? 'Pronto! Ação realizada com sucesso. 🎉';
  }

  async sendMessageStream(
    userId: string,
    dto: SendMessageDto,
    file: Express.Multer.File | undefined,
    res: import('express').Response,
  ): Promise<void> {
    const send = (data: object) => {
      try { res.write(`data: ${JSON.stringify(data)}\n\n`); } catch { /* ignore write errors on closed connection */ }
    };

    try {
      const textContent = dto.content?.trim() || '';
      const hasFile = !!file;
      const savedContent = hasFile
        ? textContent ? `${textContent}\n[arquivo: ${file!.originalname}]` : `[arquivo: ${file!.originalname}]`
        : textContent;

      // 1. Salva mensagem do usuário
      const userRecord = await this.prisma.aiMessage.create({
        data: { userId, role: 'user', content: savedContent, isRead: true, trigger: 'user_initiated' },
      });

      // 2. Histórico da conversa ativa
      const history = await this.prisma.aiMessage.findMany({
        where: { userId, isArchived: false },
        orderBy: { createdAt: 'asc' },
        take: 40,
      });

      // 3. Contexto financeiro
      const context = await this.buildContext(userId);
      const systemPrompt = this.buildSystemPrompt(context);

      const chatHistory: OpenAI.Chat.ChatCompletionMessageParam[] = history
        .filter((m) => m.id !== userRecord.id)
        .map((m) => ({ role: m.role as 'user' | 'assistant', content: m.content }));

      // 4. Monta mensagem do usuário (texto + imagem/doc opcional)
      let userMessage: OpenAI.Chat.ChatCompletionMessageParam;
      if (hasFile) {
        const base64 = file!.buffer.toString('base64');
        const mime = file!.mimetype;
        const isImage = mime.startsWith('image/');
        const isPdf = mime === 'application/pdf';

        if (isImage) {
          userMessage = {
            role: 'user',
            content: [
              ...(textContent ? [{ type: 'text' as const, text: textContent }] : [{ type: 'text' as const, text: 'Analise esta imagem e extraia as informações financeiras relevantes.' }]),
              { type: 'image_url' as const, image_url: { url: `data:${mime};base64,${base64}`, detail: 'high' as const } },
            ],
          };
        } else if (isPdf) {
          userMessage = {
            role: 'user',
            content: [
              { type: 'text' as const, text: textContent || 'Analise este documento e extraia as informações financeiras relevantes.' },
              {
                 
                type: 'file' as any,
                file: { filename: file!.originalname, file_data: `data:${mime};base64,${base64}` },
              },
            ],
          };
        } else {
          const textDecoded = file!.buffer.toString('utf-8');
          userMessage = {
            role: 'user',
            content: (textContent ? `${textContent}\n\n` : '') + `Arquivo: ${file!.originalname}\n\n${textDecoded}`,
          };
        }
      } else {
        userMessage = { role: 'user', content: textContent };
      }

      send({ type: 'thinking' });

      this.logger.log(
        `[OpenAI] sendMessageStream:initial userId=${userId} model=${this.model} historyLen=${chatHistory.length} hasFile=${hasFile}`,
      );
      // Primeira chamada: streaming, com tools
      const stream1 = await this.openai.chat.completions.create({
        model: this.model,
        messages: [
          { role: 'system', content: systemPrompt },
          ...chatHistory,
          userMessage,
        ],
        tools: TOOLS,
        tool_choice: 'auto',
        stream: true,
        max_tokens: 1500,
        temperature: 0.7,
      });

      let streamedText = '';
      const toolCallsAcc: Record<number, { id: string; name: string; arguments: string }> = {};
      let finishReason = '';

      for await (const chunk of stream1) {
        const delta = chunk.choices[0]?.delta;
        const fr = chunk.choices[0]?.finish_reason;
        if (fr) finishReason = fr;

        if (delta?.content) {
          streamedText += delta.content;
          send({ type: 'chunk', content: delta.content });
        }

        if (delta?.tool_calls) {
          for (const tc of delta.tool_calls) {
            if (!toolCallsAcc[tc.index]) {
              toolCallsAcc[tc.index] = { id: '', name: '', arguments: '' };
            }
            if (tc.id) toolCallsAcc[tc.index].id = tc.id;
            if (tc.function?.name) toolCallsAcc[tc.index].name += tc.function.name;
            if (tc.function?.arguments) toolCallsAcc[tc.index].arguments += tc.function.arguments;
          }
        }
      }

      let finalContent = streamedText;

      if (finishReason === 'tool_calls') {
        const toolCalls = Object.values(toolCallsAcc);
        const toolResults: OpenAI.Chat.ChatCompletionToolMessageParam[] = [];

        for (const tc of toolCalls) {
          send({ type: 'tool', name: tc.name });
          let result: string;
          try {
            const args = JSON.parse(tc.arguments) as Record<string, unknown>;
            result = await this.executeToolByName(userId, tc.name, args);
          } catch (e) {
            result = `Erro ao executar ferramenta: ${String(e)}`;
          }
          toolResults.push({ role: 'tool', tool_call_id: tc.id, content: result });
        }

        const assistantToolCallMsg: OpenAI.Chat.ChatCompletionAssistantMessageParam = {
          role: 'assistant',
          content: null,
          tool_calls: toolCalls.map((tc) => ({
            id: tc.id,
            type: 'function' as const,
            function: { name: tc.name, arguments: tc.arguments },
          })),
        };

        finalContent = '';
        this.logger.log(
          `[OpenAI] sendMessageStream:followup userId=${userId} historyLen=${chatHistory.length} toolResults=${toolResults.length}`,
        );
        const stream2 = await this.openai.chat.completions.create({
          model: this.model,
          messages: [
            { role: 'system', content: systemPrompt },
            ...chatHistory,
            userMessage,
            assistantToolCallMsg,
            ...toolResults,
          ],
          stream: true,
          max_tokens: 1500,
          temperature: 0.7,
        });

        for await (const chunk of stream2) {
          const text = chunk.choices[0]?.delta?.content ?? '';
          if (text) {
            finalContent += text;
            send({ type: 'chunk', content: text });
          }
        }
      }

      if (!finalContent) finalContent = 'Pronto! Ação realizada. 🎉';

      const assistantRecord = await this.prisma.aiMessage.create({
        data: { userId, role: 'assistant', content: finalContent, isRead: false, trigger: 'user_initiated' },
      });

      send({
        type: 'done',
        userMessage: this.buildMessageResponse(userRecord),
        assistantMessage: this.buildMessageResponse(assistantRecord),
      });
    } catch (error) {
      this.logger.error('Erro no streaming de IA', error);
      send({ type: 'error', message: 'Erro ao processar. Tenta de novo!' });
    } finally {
      try { res.end(); } catch { /* ignore end errors on already closed connection */ }
    }
  }

  private async executeCriarMeta(userId: string, args: CriarMetaArgs): Promise<string> {
    const targetAmount = Math.round(args.valorAlvo * 100); // converte para centavos
    const deadline = new Date();
    deadline.setMonth(deadline.getMonth() + args.prazoMeses);

    const goal = await this.prisma.goal.create({
      data: {
        userId,
        title: args.titulo,
        emoji: args.emoji,
        targetAmount,
        deadline,
        type: args.tipo as any,
        currentAmount: 0,
        percentage: 0,
        isCompleted: false,
      },
    });

    const mensalNecessario = targetAmount / args.prazoMeses / 100;

    return JSON.stringify({
      sucesso: true,
      metaCriada: {
        id: goal.id,
        titulo: goal.title,
        valorAlvo: `R$ ${(targetAmount / 100).toFixed(2)}`,
        prazo: `${args.prazoMeses} meses`,
        deadline: deadline.toLocaleDateString('pt-BR'),
        poupancaMensalNecessaria: `R$ ${mensalNecessario.toFixed(2)}`,
      },
    });
  }

  private async executeCriarOrcamento(userId: string, args: CriarOrcamentoArgs): Promise<string> {
    // Busca categoria pelo nome (case-insensitive)
    const categoria = await this.prisma.category.findFirst({
      where: {
        OR: [{ userId }, { userId: null }],
        name: { contains: args.nomeCategoria, mode: 'insensitive' },
        type: 'expense',
      },
    });

    if (!categoria) {
      return JSON.stringify({
        sucesso: false,
        erro: `Categoria "${args.nomeCategoria}" não encontrada. Categorias disponíveis precisam ser criadas primeiro no app.`,
      });
    }

    const limitAmount = Math.round(args.limiteReais * 100);
    const currentMonth = new Date().toISOString().slice(0, 7);

    await this.prisma.budget.upsert({
      where: {
        userId_categoryId_month: {
          userId,
          categoryId: categoria.id,
          month: currentMonth,
        },
      },
      create: { userId, categoryId: categoria.id, limitAmount, month: currentMonth },
      update: { limitAmount },
    });

    return JSON.stringify({
      sucesso: true,
      orcamentoCriado: {
        categoria: categoria.name,
        limite: `R$ ${args.limiteReais.toFixed(2)}`,
        mes: currentMonth,
      },
    });
  }

  private async executeDeletarMeta(userId: string, args: DeletarMetaArgs): Promise<string> {
    const goal = await this.prisma.goal.findFirst({
      where: {
        userId,
        title: { contains: args.tituloMeta, mode: 'insensitive' },
        isCompleted: false,
      },
    });

    if (!goal) {
      return JSON.stringify({ sucesso: false, erro: `Meta "${args.tituloMeta}" não encontrada.` });
    }

    await this.prisma.goal.delete({ where: { id: goal.id } });

    return JSON.stringify({ sucesso: true, metaDeletada: goal.title });
  }

  private async executeDeletarOrcamento(userId: string, args: DeletarOrcamentoArgs): Promise<string> {
    const currentMonth = new Date().toISOString().slice(0, 7);

    const categoria = await this.prisma.category.findFirst({
      where: {
        OR: [{ userId }, { userId: null }],
        name: { contains: args.nomeCategoria, mode: 'insensitive' },
        type: 'expense',
      },
    });

    if (!categoria) {
      return JSON.stringify({ sucesso: false, erro: `Categoria "${args.nomeCategoria}" não encontrada.` });
    }

    const budget = await this.prisma.budget.findFirst({
      where: { userId, categoryId: categoria.id, month: currentMonth },
    });

    if (!budget) {
      return JSON.stringify({ sucesso: false, erro: `Nenhum orçamento para "${args.nomeCategoria}" no mês atual.` });
    }

    await this.prisma.budget.delete({ where: { id: budget.id } });

    return JSON.stringify({ sucesso: true, orcamentoDeletado: categoria.name });
  }

  private async executeCriarTransacao(userId: string, args: CriarTransacaoArgs): Promise<string> {
    const categoria = await this.prisma.category.findFirst({
      where: {
        OR: [{ userId }, { userId: null }],
        name: { contains: args.nomeCategoria, mode: 'insensitive' },
        type: args.tipo === 'expense' ? 'expense' : 'income',
      },
    });

    if (!categoria) {
      return JSON.stringify({
        sucesso: false,
        erro: `Categoria "${args.nomeCategoria}" não encontrada. Tenta outro nome ou verifica as categorias disponíveis no app.`,
      });
    }

    const amount = Math.round(args.valorReais * 100);
    const date = args.data ? new Date(args.data) : new Date();

    const transacao = await this.prisma.transaction.create({
      data: {
        userId,
        type: args.tipo,
        amount,
        description: args.descricao,
        categoryId: categoria.id,
        date: date.toISOString(),
      },
    });

    return JSON.stringify({
      sucesso: true,
      transacaoCriada: {
        id: transacao.id,
        tipo: args.tipo === 'expense' ? 'despesa' : 'receita',
        valor: `R$ ${args.valorReais.toFixed(2)}`,
        descricao: transacao.description,
        categoria: categoria.name,
        data: date.toLocaleDateString('pt-BR'),
      },
    });
  }

  private async executeDeletarTransacao(userId: string, args: DeletarTransacaoArgs): Promise<string> {
    const where: any = {
      userId,
      description: { contains: args.descricao, mode: 'insensitive' },
    };

    if (args.valorReais) {
      where.amount = Math.round(args.valorReais * 100);
    }

    if (args.data) {
      const d = new Date(args.data);
      const start = new Date(d); start.setHours(0, 0, 0, 0);
      const end = new Date(d); end.setHours(23, 59, 59, 999);
      where.date = { gte: start.toISOString(), lte: end.toISOString() };
    }

    const transacao = await this.prisma.transaction.findFirst({
      where,
      include: { category: true },
      orderBy: { date: 'desc' },
    });

    if (!transacao) {
      return JSON.stringify({
        sucesso: false,
        erro: `Nenhuma transação encontrada com a descrição "${args.descricao}". Verifica se o nome está certo.`,
      });
    }

    await this.prisma.transaction.delete({ where: { id: transacao.id } });

    return JSON.stringify({
      sucesso: true,
      transacaoDeletada: {
        descricao: transacao.description,
        valor: `R$ ${(transacao.amount / 100).toFixed(2)}`,
        categoria: transacao.category?.name ?? 'Outros',
        data: new Date(transacao.date).toLocaleDateString('pt-BR'),
      },
    });
  }

  // ── Dívidas ────────────────────────────────────────────────────────────────

  private async executeCriarDivida(userId: string, args: CriarDividaArgs): Promise<string> {
    const divida = await this.prisma.debt.create({
      data: {
        userId,
        name: args.nome,
        emoji: args.emoji,
        totalAmount: Math.round(args.valorTotal * 100),
        currentBalance: Math.round(args.valorTotal * 100),
        interestRate: args.taxaJurosMensal,
        minimumPayment: Math.round(args.pagamentoMinimo * 100),
        creditor: args.credor ?? null,
        dueDay: args.diaVencimento,
        type: args.tipo as any,
        isActive: true,
      },
    });
    return JSON.stringify({
      sucesso: true,
      dividaCriada: {
        id: divida.id,
        nome: divida.name,
        valorTotal: `R$ ${args.valorTotal.toFixed(2)}`,
        taxaJuros: `${args.taxaJurosMensal}% ao mês`,
        pagamentoMinimo: `R$ ${args.pagamentoMinimo.toFixed(2)}`,
        vencimento: `Dia ${args.diaVencimento}`,
      },
    });
  }

  private async executePagarDivida(userId: string, args: PagarDividaArgs): Promise<string> {
    const divida = await this.prisma.debt.findFirst({
      where: { userId, name: { contains: args.nomeDivida, mode: 'insensitive' }, isActive: true },
    });
    if (!divida) return JSON.stringify({ sucesso: false, erro: `Dívida "${args.nomeDivida}" não encontrada.` });

    const valor = Math.round(args.valorPagamento * 100);
    const novoSaldo = Math.max(0, divida.currentBalance - valor);
    const quitada = novoSaldo === 0;
    const date = args.data ? new Date(args.data) : new Date();

    await Promise.all([
      this.prisma.debtPayment.create({
        data: { debtId: divida.id, userId, amount: valor, paidAt: date, note: args.observacao ?? null },
      }),
      this.prisma.debt.update({
        where: { id: divida.id },
        data: { currentBalance: novoSaldo, isActive: !quitada },
      }),
    ]);

    return JSON.stringify({
      sucesso: true,
      pagamento: {
        divida: divida.name,
        valorPago: `R$ ${args.valorPagamento.toFixed(2)}`,
        saldoRestante: `R$ ${(novoSaldo / 100).toFixed(2)}`,
        status: quitada ? 'QUITADA! 🎉' : 'em aberto',
      },
    });
  }

  private async executeDeletarDivida(userId: string, args: DeletarDividaArgs): Promise<string> {
    const divida = await this.prisma.debt.findFirst({
      where: { userId, name: { contains: args.nomeDivida, mode: 'insensitive' } },
    });
    if (!divida) return JSON.stringify({ sucesso: false, erro: `Dívida "${args.nomeDivida}" não encontrada.` });

    await this.prisma.debt.delete({ where: { id: divida.id } });
    return JSON.stringify({ sucesso: true, dividaDeletada: divida.name });
  }

  // ── Investimentos ──────────────────────────────────────────────────────────

  private async executeCriarInvestimento(userId: string, args: CriarInvestimentoArgs): Promise<string> {
    const valor = Math.round(args.valorInicial * 100);
    const inv = await this.prisma.investment.create({
      data: {
        userId,
        name: args.nome,
        emoji: args.emoji ?? '📈',
        type: args.tipo as any,
        institution: args.instituicao ?? null,
        initialAmount: valor,
        currentValue: valor,
        isActive: true,
        entries: {
          create: { userId, type: 'deposit', amount: valor, date: new Date() },
        },
      },
    });
    return JSON.stringify({
      sucesso: true,
      investimentoCriado: {
        id: inv.id,
        nome: inv.name,
        tipo: inv.type,
        valorInicial: `R$ ${args.valorInicial.toFixed(2)}`,
      },
    });
  }

  private async executeRegistrarAporte(userId: string, args: RegistrarAporteArgs): Promise<string> {
    const inv = await this.prisma.investment.findFirst({
      where: { userId, name: { contains: args.nomeInvestimento, mode: 'insensitive' }, isActive: true },
    });
    if (!inv) return JSON.stringify({ sucesso: false, erro: `Investimento "${args.nomeInvestimento}" não encontrado.` });

    const valor = Math.round(args.valor * 100);
    const date = args.data ? new Date(args.data) : new Date();

    let novoValor = inv.currentValue;
    let novoInicial = inv.initialAmount;
    if (args.tipoMovimento === 'deposit') { novoValor += valor; novoInicial += valor; }
    else if (args.tipoMovimento === 'withdrawal') { novoValor = Math.max(0, novoValor - valor); }
    else if (args.tipoMovimento === 'yield') { novoValor += valor; }

    await Promise.all([
      this.prisma.investmentEntry.create({
        data: { investmentId: inv.id, userId, type: args.tipoMovimento as any, amount: valor, date, note: args.observacao ?? null },
      }),
      this.prisma.investment.update({
        where: { id: inv.id },
        data: { currentValue: novoValor, initialAmount: novoInicial },
      }),
    ]);

    const tipoLabel = args.tipoMovimento === 'deposit' ? 'Aporte' : args.tipoMovimento === 'withdrawal' ? 'Resgate' : 'Rendimento';
    return JSON.stringify({
      sucesso: true,
      movimento: {
        tipo: tipoLabel,
        investimento: inv.name,
        valor: `R$ ${args.valor.toFixed(2)}`,
        novoSaldo: `R$ ${(novoValor / 100).toFixed(2)}`,
      },
    });
  }

  private async executeDeletarInvestimento(userId: string, args: DeletarInvestimentoArgs): Promise<string> {
    const inv = await this.prisma.investment.findFirst({
      where: { userId, name: { contains: args.nomeInvestimento, mode: 'insensitive' } },
    });
    if (!inv) return JSON.stringify({ sucesso: false, erro: `Investimento "${args.nomeInvestimento}" não encontrado.` });

    await this.prisma.investment.delete({ where: { id: inv.id } });
    return JSON.stringify({ sucesso: true, investimentoDeletado: inv.name });
  }

  // ── Renda ──────────────────────────────────────────────────────────────────

  private async executeCriarFonteRenda(userId: string, args: CriarFonteRendaArgs): Promise<string> {
    const fonte = await this.prisma.incomeSource.create({
      data: {
        userId,
        name: args.nome,
        emoji: args.emoji ?? '💰',
        type: args.tipo as any,
        amount: Math.round(args.valorMensal * 100),
        frequency: (args.frequencia ?? 'monthly') as any,
        goalAmount: args.metaRenda ? Math.round(args.metaRenda * 100) : null,
        notes: args.observacoes ?? null,
        isActive: true,
      },
    });
    return JSON.stringify({
      sucesso: true,
      fonteCriada: { id: fonte.id, nome: fonte.name, tipo: fonte.type, valorMensal: `R$ ${args.valorMensal.toFixed(2)}` },
    });
  }

  private async executeDeletarFonteRenda(userId: string, args: DeletarFonteRendaArgs): Promise<string> {
    const fonte = await this.prisma.incomeSource.findFirst({
      where: { userId, name: { contains: args.nomeFonte, mode: 'insensitive' }, isActive: true },
    });
    if (!fonte) return JSON.stringify({ sucesso: false, erro: `Fonte de renda "${args.nomeFonte}" não encontrada.` });

    await this.prisma.incomeSource.update({ where: { id: fonte.id }, data: { isActive: false } });
    return JSON.stringify({ sucesso: true, fonteDeletada: fonte.name });
  }

  // ── Perfil pessoal ─────────────────────────────────────────────────────────

  private async executeSalvarPerfil(userId: string, args: SalvarPerfilArgs): Promise<string> {
    const data: any = {};
    if (args.profissao !== undefined) data.profissao = args.profissao;
    if (args.empresa !== undefined) data.empresa = args.empresa;
    if (args.rendaBrutaMensal !== undefined) data.rendaBrutaMensal = Math.round(args.rendaBrutaMensal * 100);
    if (args.taxaHoraria !== undefined) data.taxaHoraria = Math.round(args.taxaHoraria * 100);
    if (args.horasPorDia !== undefined) data.horasPorDia = args.horasPorDia;
    if (args.diasPorMes !== undefined) data.diasPorMes = args.diasPorMes;
    if (args.sonhos !== undefined) data.sonhos = args.sonhos;
    if (args.anotacoes !== undefined) data.anotacoes = args.anotacoes;

    await this.prisma.userProfile.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    });

    return JSON.stringify({ sucesso: true, perfilAtualizado: data });
  }

  // ── Planejamento ───────────────────────────────────────────────────────────

  private async executeAtualizarPlanejamento(userId: string, args: AtualizarPlanejamentoArgs): Promise<string> {
    const data: any = {};
    if (args.idadeAtual !== undefined) data.currentAge = args.idadeAtual;
    if (args.idadeAposentadoria !== undefined) data.retirementAge = args.idadeAposentadoria;
    if (args.rendaMensalDesejada !== undefined) data.desiredMonthlyIncome = Math.round(args.rendaMensalDesejada * 100);
    if (args.taxaRetornoEsperada !== undefined) data.expectedReturnRate = args.taxaRetornoEsperada;
    if (args.taxaInflacao !== undefined) data.inflationRate = args.taxaInflacao;

    const plano = await this.prisma.longTermPlan.upsert({
      where: { userId },
      create: {
        userId,
        currentAge: args.idadeAtual ?? 30,
        retirementAge: args.idadeAposentadoria ?? 65,
        desiredMonthlyIncome: args.rendaMensalDesejada ? Math.round(args.rendaMensalDesejada * 100) : 500000,
        expectedReturnRate: args.taxaRetornoEsperada ?? 8.0,
        inflationRate: args.taxaInflacao ?? 4.0,
      },
      update: data,
    });

    return JSON.stringify({
      sucesso: true,
      planejamento: {
        idadeAtual: plano.currentAge,
        idadeAposentadoria: plano.retirementAge,
        anosAteAposentadoria: plano.retirementAge - plano.currentAge,
        rendaMensalDesejada: `R$ ${(plano.desiredMonthlyIncome / 100).toFixed(2)}`,
        taxaRetorno: `${plano.expectedReturnRate}% ao ano`,
        inflacao: `${plano.inflationRate}% ao ano`,
      },
    });
  }

  private executeCalculadora(args: CalculadoraArgs): string {
    const p = args.parametros;
    const fmt = (v: number) => `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    const fmtPct = (v: number) => `${(v * 100).toFixed(4)}%`;

    try {
      switch (args.operacao) {
        case 'juros_compostos': {
          // M = C * (1 + i)^n
          const montante = p.capital * Math.pow(1 + p.taxa_ao_mes / 100, p.meses);
          const juros = montante - p.capital;
          return JSON.stringify({
            operacao: 'Juros Compostos',
            capital_inicial: fmt(p.capital),
            taxa_mensal: `${p.taxa_ao_mes}%`,
            periodo: `${p.meses} meses`,
            montante_final: fmt(montante),
            juros_totais: fmt(juros),
            multiplicador: `${(montante / p.capital).toFixed(2)}x`,
          });
        }

        case 'juros_simples': {
          // J = C * i * n
          const juros = p.capital * (p.taxa_ao_mes / 100) * p.meses;
          const montante = p.capital + juros;
          return JSON.stringify({
            operacao: 'Juros Simples',
            capital_inicial: fmt(p.capital),
            taxa_mensal: `${p.taxa_ao_mes}%`,
            periodo: `${p.meses} meses`,
            juros_totais: fmt(juros),
            montante_final: fmt(montante),
          });
        }

        case 'prestacao_price': {
          // PMT = PV * i / (1 - (1+i)^-n)
          const i = p.taxa_ao_mes / 100;
          const pmt = p.principal * i / (1 - Math.pow(1 + i, -p.meses));
          const totalPago = pmt * p.meses;
          const totalJuros = totalPago - p.principal;
          return JSON.stringify({
            operacao: 'Tabela Price (parcela fixa)',
            valor_financiado: fmt(p.principal),
            taxa_mensal: `${p.taxa_ao_mes}%`,
            numero_parcelas: p.meses,
            valor_parcela: fmt(pmt),
            total_pago: fmt(totalPago),
            total_de_juros: fmt(totalJuros),
            custo_efetivo: `${((totalJuros / p.principal) * 100).toFixed(1)}% sobre o principal`,
          });
        }

        case 'tempo_dobrar': {
          // Regra dos 72: anos = 72 / taxa_ao_ano
          const anos = 72 / p.taxa_ao_ano;
          const mesesCalc = anos * 12;
          return JSON.stringify({
            operacao: 'Regra dos 72 — Tempo para dobrar o capital',
            taxa_ao_ano: `${p.taxa_ao_ano}%`,
            tempo_para_dobrar: `${anos.toFixed(1)} anos (${Math.round(mesesCalc)} meses)`,
            observacao: 'Regra aproximada, válida para taxas entre 6% e 10% ao ano com boa precisão',
          });
        }

        case 'valor_futuro': {
          // VF de aportes mensais: FV = PMT * ((1+i)^n - 1) / i  +  PV*(1+i)^n
          const i = p.taxa_ao_mes / 100;
          const n = p.meses;
          const vf_aportes = p.aporte_mensal * (Math.pow(1 + i, n) - 1) / i;
          const vf_inicial = (p.valor_inicial ?? 0) * Math.pow(1 + i, n);
          const total = vf_aportes + vf_inicial;
          const totalAportado = p.aporte_mensal * n + (p.valor_inicial ?? 0);
          const rendimento = total - totalAportado;
          return JSON.stringify({
            operacao: 'Valor Futuro com Aportes Mensais',
            aporte_mensal: fmt(p.aporte_mensal),
            valor_inicial: fmt(p.valor_inicial ?? 0),
            taxa_mensal: `${p.taxa_ao_mes}%`,
            periodo: `${n} meses (${(n / 12).toFixed(1)} anos)`,
            total_aportado: fmt(totalAportado),
            rendimento_gerado: fmt(rendimento),
            patrimonio_final: fmt(total),
            multiplicador: `${(total / totalAportado).toFixed(2)}x o que você colocou`,
          });
        }

        case 'inflacao_real': {
          // Rendimento real = ((1 + nominal) / (1 + inflacao)) - 1
          const real = ((1 + p.taxa_nominal_ao_ano / 100) / (1 + p.inflacao_ao_ano / 100)) - 1;
          return JSON.stringify({
            operacao: 'Rendimento Real (descontando inflação)',
            taxa_nominal_ao_ano: `${p.taxa_nominal_ao_ano}%`,
            inflacao_ao_ano: `${p.inflacao_ao_ano}%`,
            rendimento_real_ao_ano: fmtPct(real),
            interpretacao: real > 0
              ? `Seu dinheiro cresce ${fmtPct(real)} acima da inflação — está ganhando poder de compra`
              : `Seu dinheiro perde ${fmtPct(Math.abs(real))} por ano em termos reais — está perdendo poder de compra`,
          });
        }

        case 'percentual': {
          const pct = (p.valor / p.total) * 100;
          return JSON.stringify({
            operacao: 'Percentual',
            valor: fmt(p.valor),
            total: fmt(p.total),
            percentual: `${pct.toFixed(2)}%`,
          });
        }

        default:
          return JSON.stringify({ erro: 'Operação não reconhecida.' });
      }
    } catch (err) {
      return JSON.stringify({ erro: `Erro no cálculo: ${String(err)}` });
    }
  }

  private async executeBuscarInternet(args: BuscarInternetArgs): Promise<string> {
    const apiKey = this.config.get<string>('TAVILY_API_KEY');
    if (!apiKey) {
      return JSON.stringify({ erro: 'Busca na internet não configurada (TAVILY_API_KEY ausente).' });
    }

    try {
      const response = await fetch('https://api.tavily.com/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          api_key: apiKey,
          query: args.query,
          search_depth: 'basic',
          max_results: 5,
          include_answer: true,
          include_raw_content: false,
        }),
      });

      if (!response.ok) {
        return JSON.stringify({ erro: `Busca falhou com status ${response.status}` });
      }

      const data = (await response.json()) as {
        answer?: string;
        results?: { title: string; url: string; content: string }[];
      };

      const results = (data.results ?? []).map((r) => ({
        titulo: r.title,
        url: r.url,
        resumo: r.content?.slice(0, 400),
      }));

      return JSON.stringify({
        resposta_direta: data.answer ?? null,
        fontes: results,
      });
    } catch (err) {
      this.logger.error('Erro ao buscar na internet (Tavily)', err);
      return JSON.stringify({ erro: 'Não foi possível realizar a busca agora.' });
    }
  }

  // ─── Contexto financeiro ──────────────────────────────────────────────────

  private async buildContext(userId: string): Promise<Record<string, unknown>> {
    const now = new Date();
    const sixtyDaysAgo = new Date(now);
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const [transactions, budgets, goals, debts, investments, incomeSources, recorrentes] =
      await Promise.all([
        this.prisma.transaction.findMany({
          where: { userId, date: { gte: sixtyDaysAgo.toISOString() } },
          include: { category: true },
          orderBy: { date: 'desc' },
          take: 30,
        }),
        this.prisma.budget.findMany({
          where: { userId, month: currentMonth },
          include: { category: true },
        }),
        this.prisma.goal.findMany({
          where: { userId, isCompleted: false },
          orderBy: { createdAt: 'desc' },
          take: 10,
        }),
        this.prisma.debt.findMany({
          where: { userId, isActive: true },
          orderBy: { createdAt: 'desc' },
          take: 10,
        }),
        this.prisma.investment.findMany({
          where: { userId },
          orderBy: { createdAt: 'desc' },
          take: 10,
        }),
        this.prisma.incomeSource.findMany({
          where: { userId, isActive: true },
          orderBy: { createdAt: 'desc' },
          take: 10,
        }),
        this.prisma.recurringTransaction.findMany({
          where: { userId, status: 'active' },
          include: { category: true },
          orderBy: { createdAt: 'desc' },
        }),
      ]);

    const [user, perfil] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId }, select: { name: true } }),
      this.prisma.userProfile.findUnique({ where: { userId } }),
    ]);

    const totalIncome = transactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const totalExpense = transactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);

    const expenseByCategory: Record<string, number> = {};
    for (const t of transactions.filter((t) => t.type === 'expense')) {
      const cat = t.category?.name ?? 'Outros';
      expenseByCategory[cat] = (expenseByCategory[cat] ?? 0) + t.amount;
    }

    const toCurrency = (cents: number) => `R$ ${(cents / 100).toFixed(2)}`;

    return {
      mes_atual: currentMonth,
      resumo_financeiro: {
        receitas_60_dias: toCurrency(totalIncome),
        despesas_60_dias: toCurrency(totalExpense),
        saldo_60_dias: toCurrency(totalIncome - totalExpense),
      },
      gastos_por_categoria: Object.fromEntries(
        Object.entries(expenseByCategory).sort(([, a], [, b]) => b - a).map(([k, v]) => [k, toCurrency(v)]),
      ),
      custos_fixos_recorrentes: recorrentes.map((r) => ({
        tipo: r.type === 'income' ? 'receita fixa' : 'despesa fixa',
        valor_mensal: toCurrency(r.amount),
        descricao: r.description,
        categoria: r.category?.name ?? 'Outros',
        dia_vencimento: r.dayOfMonth,
      })),
      ultimas_transacoes: transactions.map((t) => ({
        tipo: t.type === 'income' ? 'receita' : 'despesa',
        fixo: !!t.recurringTransactionId,
        valor: toCurrency(t.amount),
        descricao: t.description,
        categoria: t.category?.name ?? 'Outros',
        data: t.date,
      })),
      orcamentos_mes_atual: budgets.map((b) => ({
        categoria: b.category?.name ?? '',
        limite: toCurrency(b.limitAmount),
      })),
      metas: goals.map((g) => ({
        nome: g.title,
        valor_atual: toCurrency(g.currentAmount),
        valor_alvo: toCurrency(g.targetAmount),
        progresso: `${Math.round((g.currentAmount / g.targetAmount) * 100)}%`,
        prazo: g.deadline,
      })),
      dividas: debts.map((d) => ({
        nome: d.name,
        tipo: d.type,
        total_original: toCurrency(d.totalAmount),
        saldo_atual: toCurrency(d.currentBalance),
        parcela_minima: toCurrency(d.minimumPayment),
        juros_mes: `${d.interestRate}%`,
        credor: d.creditor,
        dia_vencimento: d.dueDay,
      })),
      investimentos: investments.map((i) => ({
        nome: i.name,
        tipo: i.type,
        instituicao: i.institution,
        valor_atual: toCurrency(i.currentValue),
        valor_aportado: toCurrency(i.initialAmount),
        rentabilidade: i.initialAmount > 0
          ? `${(((i.currentValue - i.initialAmount) / i.initialAmount) * 100).toFixed(1)}%`
          : '0%',
      })),
      fontes_de_renda: incomeSources.map((s) => ({
        nome: s.name,
        tipo: s.type,
        valor_mensal: toCurrency(s.amount),
        frequencia: s.frequency,
        observacoes: s.notes ?? null,
      })),
      perfil_pessoal: perfil ? {
        nome: user?.name ?? null,
        profissao: perfil.profissao,
        empresa: perfil.empresa,
        renda_bruta_mensal: perfil.rendaBrutaMensal ? toCurrency(perfil.rendaBrutaMensal) : null,
        taxa_horaria: perfil.taxaHoraria ? toCurrency(perfil.taxaHoraria) : null,
        horas_por_dia: perfil.horasPorDia,
        dias_por_mes: perfil.diasPorMes,
        sonhos: perfil.sonhos,
        anotacoes: perfil.anotacoes,
      } : {
        nome: user?.name ?? null,
        aviso: 'Perfil pessoal ainda não preenchido. A IA deve perguntar naturalmente durante a conversa.',
      },
    };
  }

  private buildSystemPrompt(context: Record<string, unknown>): string {
    return this.promptTemplate.replace(
      '{{USER_CONTEXT}}',
      JSON.stringify(context, null, 2),
    );
  }


  // ─── Helper ───────────────────────────────────────────────────────────────

  private buildMessageResponse(message: {
    id: string;
    role: string;
    content: string;
    isRead: boolean;
    trigger: string | null;
    metadata: unknown;
    createdAt: Date;
  }): AiMessage {
    return {
      id: message.id,
      role: message.role as AiMessage['role'],
      content: message.content,
      isRead: message.isRead,
      trigger: message.trigger,
      metadata: message.metadata as Record<string, unknown> | null,
      createdAt: message.createdAt,
    };
  }
}
