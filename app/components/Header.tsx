"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { BotaoJanela } from "./Janela";

const ABAS = [
  ["Início", "/"], ["Recursos", "/recursos"], ["Vídeos", "/videos"], ["Planos", "/planos"],
  ["PC", "/pc"], ["Novidades", "/changelog"], ["Ajuda", "/faq"],
] as const;

export default function Header() {
  const [nome, setNome] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<NodeJS.Timeout | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const session = sessionStorage.getItem("macroforge_session");
    if (session) {
      try {
        const data = JSON.parse(session);
        setNome(data.cliente?.nome?.split(" ")[0] || null);
      } catch {
        setNome(null);
      }
    } else {
      setNome(null);
    }
  }, [pathname]);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  function handleMouseEnter() {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setMenuOpen(true);
  }

  function handleMouseLeave() {
    closeTimer.current = setTimeout(() => {
      setMenuOpen(false);
    }, 400);
  }

  function handleLogout() {
    sessionStorage.removeItem("macroforge_session");
    setNome(null);
    setMenuOpen(false);
    window.location.href = "/";
  }

  function navegar(path: string) {
    setMenuOpen(false);
    router.push(path);
  }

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
            <div
              className="relative"
              ref={menuRef}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 text-white text-sm hover:text-amber-500 transition-colors py-2"
              >
                Olá, <span className="text-amber-500 font-bold">{nome}</span>
                <span className={`text-gray-400 text-lg transition-transform ${menuOpen ? "rotate-180" : ""}`}>&#9662;</span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full w-52 bg-[#161B22] border border-gray-700 rounded-xl shadow-xl overflow-hidden">
                  <button
                    onClick={() => navegar("/painel")}
                    className="w-full flex items-center gap-2 px-4 py-3 text-sm text-white hover:bg-amber-500/10 transition-colors text-left"
                  >
                    Meu painel
                  </button>
                  <button
                    onClick={() => navegar("/painel#dados")}
                    className="w-full flex items-center gap-2 px-4 py-3 text-sm text-gray-400 hover:bg-amber-500/10 hover:text-white transition-colors text-left"
                  >
                    Alterar dados
                  </button>
                  <button
                    onClick={() => navegar("/painel#senha")}
                    className="w-full flex items-center gap-2 px-4 py-3 text-sm text-gray-400 hover:bg-amber-500/10 hover:text-white transition-colors text-left"
                  >
                    Alterar senha
                  </button>
                  <button
                    onClick={() => navegar("/painel#dispositivo")}
                    className="w-full flex items-center gap-2 px-4 py-3 text-sm text-gray-400 hover:bg-amber-500/10 hover:text-white transition-colors text-left"
                  >
                    Reset de dispositivo
                  </button>
                  <div className="border-t border-gray-700"></div>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 transition-colors text-left"
                  >
                    Sair
                  </button>
                </div>
              )}
            </div>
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
