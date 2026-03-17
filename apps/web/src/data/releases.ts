export interface ReleaseFeature {
  emoji: string;
  title: string;
  description: string;
}

export interface ReleaseNote {
  version: string;
  date: string;
  title: string;
  features: ReleaseFeature[];
}

export const releases: ReleaseNote[] = [
  {
    version: "1.3.0",
    date: "2026-03-17",
    title: "IA, Orcamento e Investimentos",
    features: [
      {
        emoji: "🤖",
        title: "Chat com IA",
        description: "Converse com a IA para tirar duvidas e receber dicas financeiras personalizadas",
      },
      {
        emoji: "📋",
        title: "Orcamento mensal",
        description: "Defina limites de gastos por categoria e acompanhe em tempo real",
      },
      {
        emoji: "💳",
        title: "Controle de dividas",
        description: "Gerencie suas dividas e acompanhe o progresso de pagamento",
      },
      {
        emoji: "📈",
        title: "Investimentos",
        description: "Acompanhe seus investimentos e veja o rendimento",
      },
      {
        emoji: "🏥",
        title: "Saude financeira",
        description: "Veja seu score de saude financeira e receba recomendacoes",
      },
    ],
  },
  {
    version: "1.2.0",
    date: "2026-01-25",
    title: "Transacoes Agendadas",
    features: [
      {
        emoji: "📅",
        title: "Agende transacoes",
        description: "Crie gastos e entradas para datas futuras direto no botao + Gasto ou + Entrada",
      },
      {
        emoji: "⏰",
        title: "Execucao automatica",
        description: "Quando a data chegar, a transacao e criada automaticamente",
      },
      {
        emoji: "📋",
        title: "Aba Agendadas",
        description: "Veja e gerencie todas as suas transacoes agendadas em um so lugar",
      },
    ],
  },
  {
    version: "1.1.0",
    date: "2026-01-20",
    title: "Transacoes Fixas",
    features: [
      {
        emoji: "🔄",
        title: "Transacoes recorrentes",
        description: "Configure gastos e entradas que se repetem todo mes",
      },
      {
        emoji: "⚡",
        title: "Geracao automatica",
        description: "Suas transacoes fixas sao criadas automaticamente no dia configurado",
      },
    ],
  },
  {
    version: "1.0.0",
    date: "2026-01-15",
    title: "Lancamento do DinDin",
    features: [
      {
        emoji: "💰",
        title: "Controle seus gastos",
        description: "Registre todas as suas movimentacoes de forma simples e rapida",
      },
      {
        emoji: "📊",
        title: "Resumo mensal",
        description: "Veja graficos e estatisticas do seu mes",
      },
      {
        emoji: "🎯",
        title: "Metas financeiras",
        description: "Defina metas e acompanhe seu progresso",
      },
      {
        emoji: "🔥",
        title: "Streak de atividade",
        description: "Mantenha sua sequencia de dias registrando gastos",
      },
    ],
  },
];

export const CURRENT_VERSION = "1.3.0";

export function getLatestRelease(): ReleaseNote {
  return releases[0];
}

export function hasNewRelease(lastSeenVersion: string | null): boolean {
  if (!lastSeenVersion) return true;
  return CURRENT_VERSION !== lastSeenVersion;
}
