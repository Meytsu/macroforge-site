"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useSessao } from "@/app/lib/sessao";
import { BotaoJanela } from "./Janela";
import MenuDaConta from "./MenuDaConta";

const ABAS = [
  ["Início", "/"],
  ["Planos", "/planos"],
  ["Novidades", "/changelog"],
  ["Recursos", "/recursos"],
  ["Vídeos", "/videos"],
  ["PC", "/pc"],
  ["Ajuda", "/faq"],
] as const;

export default function Header() {
  const pathname = usePathname();
  const nome = useSessao()?.cliente.nome?.split(" ")[0];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 vidro">
      <div className="flex flex-wrap items-center justify-between gap-x-2 px-5 lg:gap-x-6 pt-2 lg:h-16 lg:flex-nowrap lg:px-[3vw] lg:pt-0">
        <Link href="/" className="flex shrink-0 items-center gap-2 lg:flex-1 lg:gap-2.5">
          <span className="brilho brilho-escudo relative block"><Image src="/escudo.webp" alt="" width={222} height={256} priority className="h-9 w-auto lg:h-10" /></span>
          {/* desce o tanto que a perna do "g" ocupa: o meio das letras fica no meio do escudo */}
          <span className="brilho brilho-marca relative block translate-y-[12.9%]"><Image src="/marca.webp" alt="MacroForge" width={961} height={128} priority className="h-3.5 w-auto min-[380px]:h-4 lg:h-5" /></span>
        </Link>
        {/* As abas: no meio no computador; embaixo, deslizando para o lado, no celular */}
        <nav aria-label="Principal" className="order-last -mx-1 flex w-full gap-1 overflow-x-auto [scrollbar-width:none] lg:order-none lg:mx-0 lg:w-auto lg:shrink-0 lg:gap-0">
          {ABAS.map(([titulo, caminho], i) => (
            <Link style={{ "--aba": i } as React.CSSProperties}
              key={caminho}
              href={caminho}
              aria-current={pathname === caminho ? "page" : undefined}
              className={`aba whitespace-nowrap border-b-2 border-transparent px-3 py-2 text-sm lg:px-2.5 lg:py-5 lg:text-base ${
                pathname === caminho ? "text-ouro-forte" : "text-[#c9ced6]"
              }`}
            >
              <span>{titulo}</span>
            </Link>
          ))}
        </nav>
        <div className="flex lg:flex-1 lg:justify-end items-center gap-2.5 min-[380px]:gap-4">
          {nome ? (
            <MenuDaConta nome={nome} />
          ) : (
            <>
              <BotaoJanela nome="entrar" ancora className="aba py-1.5 text-sm font-bold text-gray-300"><span>Entrar</span></BotaoJanela>
              <BotaoJanela nome="cadastro" className="botao-brilho bg-amber-500 text-black text-sm font-bold px-3 min-[380px]:px-4 py-2 rounded-lg">Criar conta</BotaoJanela>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
