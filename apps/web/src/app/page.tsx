import Link from "next/link";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "DinDin",
  description:
    "App de controle de gastos simples e visual para jovens organizarem suas financas",
  url: "https://dindin.biellil.com.br",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web, iOS, Android",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "BRL",
  },
  featureList: [
    "Controle de gastos",
    "Metas financeiras",
    "Graficos e resumos",
    "Streak de controle diario",
  ],
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.8",
    ratingCount: "127",
    bestRating: "5",
    worstRating: "1",
  },
};

const features = [
  {
    emoji: "🎯",
    title: "Simples de usar",
    description: "Nada de planilhas complicadas. Adicione gastos em segundos.",
  },
  {
    emoji: "📊",
    title: "Graficos visuais",
    description: "Veja pra onde seu dinheiro vai com graficos claros.",
  },
  {
    emoji: "🔥",
    title: "Streak diario",
    description: "Mantenha o controle todo dia e veja seu progresso.",
  },
  {
    emoji: "🎁",
    title: "100% gratuito",
    description: "Sem planos pagos, sem anuncios. Totalmente gratis.",
  },
];

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-zinc-100 dark:from-zinc-900 dark:to-black">
        {/* Hero Section */}
        <main className="flex flex-col items-center gap-8 px-4 py-16 text-center md:py-24">
          <div className="flex items-center gap-3">
            <span className="text-6xl">💰</span>
          </div>

          <div>
            <h1 className="text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-6xl">
              DinDin
            </h1>
            <p className="mt-3 text-xl text-zinc-600 dark:text-zinc-400 md:text-2xl">
              Controle sua grana de forma simples
            </p>
          </div>

          <p className="max-w-md text-lg text-zinc-500 dark:text-zinc-400">
            Sem complicacao, sem termos dificeis. So voce e seu dinheiro.
          </p>

          <div className="flex gap-4">
            <Link
              href="/dashboard"
              className="rounded-full bg-zinc-900 px-8 py-3 text-lg font-medium text-white transition-all hover:scale-105 hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Começar agora
            </Link>
          </div>
        </main>

        {/* Features Section */}
        <section className="px-4 py-16 md:py-24">
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-12 text-center text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              Por que usar o DinDin?
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <span className="text-4xl">{feature.emoji}</span>
                  <h3 className="mt-4 text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="px-4 py-16 text-center md:py-24">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">
              Pronto pra organizar sua grana?
            </h2>
            <p className="mt-4 text-lg text-zinc-600 dark:text-zinc-400">
              Comece agora mesmo. É de graça!
            </p>
            <Link
              href="/dashboard"
              className="mt-8 inline-block rounded-full bg-zinc-900 px-10 py-4 text-lg font-medium text-white transition-all hover:scale-105 hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Começar agora
            </Link>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-zinc-200 px-4 py-8 text-center text-sm text-zinc-500 dark:border-zinc-800">
          <p>DinDin - Controle financeiro simples para jovens</p>
        </footer>
      </div>
    </>
  );
}
