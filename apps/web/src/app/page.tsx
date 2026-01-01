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

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-zinc-50 to-zinc-100 dark:from-zinc-900 dark:to-black">
        <main className="flex flex-col items-center gap-8 p-8 text-center">
        <div className="flex items-center gap-3">
          <span className="text-6xl">💰</span>
        </div>

        <div>
          <h1 className="text-5xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            DinDin
          </h1>
          <p className="mt-2 text-xl text-zinc-600 dark:text-zinc-400">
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
            Comecar agora
          </Link>
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm text-zinc-500">
          <span className="flex items-center gap-1">
            <span>🔥</span> Streak de controle
          </span>
          <span className="flex items-center gap-1">
            <span>📊</span> Graficos simples
          </span>
          <span className="flex items-center gap-1">
            <span>🎯</span> Metas rapidas
          </span>
        </div>
        </main>
      </div>
    </>
  );
}
