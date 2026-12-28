import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import Header from "./components/Header";
import LuzesDoFundo from "./components/LuzesDoFundo";
import { Analytics } from "@vercel/analytics/next";
import JanelaCadastro from "./components/JanelaCadastro";
import JanelaEntrar from "./components/JanelaEntrar";
import JanelasDaConta from "./components/JanelasDaConta";

// A mesma letra do app Android.
const outfit = Outfit({ variable: "--font-outfit", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MacroForge — Automação para celular, emulador e PC",
  description: "Automatize qualquer tarefa no celular ou emulador. Toques, arrastes, reconhecimento de imagem e lógica condicional. Funciona em jogos, apps e BlueStacks.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <LuzesDoFundo />
        <Header />
        {children}
        <JanelaEntrar />
        <JanelaCadastro />
        <JanelasDaConta />
        <Analytics />
      </body>
    </html>
  );
}
