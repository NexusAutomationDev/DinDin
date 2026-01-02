import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Providers } from "@/providers";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = "https://dindin.biellil.com.br";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "DinDin - Controle de Gastos Simples para Jovens",
    template: "%s | DinDin",
  },
  description:
    "Controle seus gastos de forma simples e visual. App gratuito para jovens organizarem suas finanças sem complicação.",
  keywords: [
    "controle de gastos",
    "finanças pessoais",
    "app financeiro",
    "gerenciador de dinheiro",
    "orçamento pessoal",
    "controle financeiro",
    "gastos mensais",
    "economia",
    "jovens",
    "finanças para jovens",
  ],
  authors: [{ name: "DinDin" }],
  creator: "DinDin",
  publisher: "DinDin",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: siteUrl,
    siteName: "DinDin",
    title: "DinDin - Controle de Gastos Simples para Jovens",
    description:
      "Controle seus gastos de forma simples e visual. App gratuito para jovens organizarem suas financas.",
  },
  twitter: {
    card: "summary_large_image",
    title: "DinDin - Controle de Gastos Simples",
    description:
      "Controle seus gastos de forma simples e visual. App gratuito para jovens.",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "DinDin",
  },
  formatDetection: {
    telephone: false,
  },
  alternates: {
    canonical: siteUrl,
  },
  category: "finance",
};

export const viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
