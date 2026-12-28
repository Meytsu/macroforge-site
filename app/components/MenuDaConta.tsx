"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { sairDaConta } from "@/app/lib/sessao";
import { abrirJanela } from "./Janela";

const ICONES = {
  painel: "M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z",
  aparelhos: "M7 2.5h10a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V4A1.5 1.5 0 0 1 7 2.5zM10.5 18.5h3",
  dados: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 3.5-6 8-6s8 2 8 6",
  senha: "M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11M12 15v2",
  confirmar: "M3 6h18v12H3zM3 7l9 6 9-6",
  sair: "M10 4H5v16h5M14 8l4 4-4 4M18 12H9",
};

/** Mostra onde estão os aparelhos no painel: rola até lá (celular) e acende a volta do quadro por um instante. */
function mostrarAparelhos(tentativa = 0) {
  const quadro = document.getElementById("aparelhos");
  if (!quadro) { if (tentativa < 20) setTimeout(() => mostrarAparelhos(tentativa + 1), 150); return; }
  quadro.scrollIntoView({ block: "nearest" });
  quadro.animate([{ filter: "drop-shadow(0 0 0 #e5b52100)" }, { filter: "drop-shadow(0 0 9px #e5b521)" }, { filter: "drop-shadow(0 0 0 #e5b52100)" }], { duration: 1400 });
}

/** O menu do nome, em balão. Abre passando o mouse, no toque ou pelo teclado; fecha ao sair, no Esc ou ao tocar fora. */
export default function MenuDaConta({ nome, confirmar }: { nome: string; confirmar: boolean }) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const saida = useRef<number>(undefined);
  const caminho = usePathname();
  const router = useRouter();

  useEffect(() => {
    const fora = (e: PointerEvent) => { if (!raiz.current?.contains(e.target as Node)) setAberto(false); };
    document.addEventListener("pointerdown", fora);
    return () => { document.removeEventListener("pointerdown", fora); window.clearTimeout(saida.current); };
  }, []);

  const irAoPainel = () => { if (caminho !== "/painel") router.push("/painel"); };
  const itens: [string, string, () => void][] = [
    ...(confirmar ? [["Confirmar e-mail", ICONES.confirmar, () => abrirJanela("confirmar")] as [string, string, () => void]] : []),
    ["Meu painel", ICONES.painel, irAoPainel],
    ["Meus aparelhos", ICONES.aparelhos, () => { irAoPainel(); mostrarAparelhos(); }],
    ["Alterar dados", ICONES.dados, () => abrirJanela("dados")],
    ["Alterar senha", ICONES.senha, () => abrirJanela("senha")],
    ["Sair", ICONES.sair, sairDaConta],
  ];

  return (
    <div
      ref={raiz}
      className="relative z-10" // por cima das abas, que no celular ficam embaixo
      onPointerEnter={(e) => { if (e.pointerType === "mouse") { window.clearTimeout(saida.current); setAberto(true); } }}
      onPointerLeave={(e) => { if (e.pointerType === "mouse") saida.current = window.setTimeout(() => setAberto(false), 300); }}
      onKeyDown={(e) => { if (e.key === "Escape" && aberto) { setAberto(false); botao.current?.focus(); } }}
      onBlur={(e) => { if (e.relatedTarget && !raiz.current?.contains(e.relatedTarget)) setAberto(false); }}
    >
      <button
        ref={botao}
        type="button"
        aria-expanded={aberto}
        aria-controls="menu-da-conta"
        // com o mouse ele já abriu ao passar por cima: o clique não pode fechar
        onClick={(e) => setAberto((e.nativeEvent as PointerEvent).pointerType === "mouse" || !aberto)}
        className="flex cursor-pointer items-center gap-1.5 py-2 text-sm"
      >
        <span className={confirmar ? "max-sm:hidden" : ""}>Olá,</span> <span className={`${confirmar ? "max-w-10 min-[360px]:max-w-[4.5rem] sm:max-w-28" : "max-w-28"} truncate font-bold text-ouro-forte`}>{nome}</span>
        <svg viewBox="0 0 16 16" className={`h-4 w-4 text-ouro transition-transform duration-300 ${aberto ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3.5 6 4.5 4.5L12.5 6" /></svg>
      </button>
      <div id="menu-da-conta" data-aberto={aberto || undefined} className="menu-conta absolute right-0 top-full pt-2.5">
        <ul className="relative w-56 rounded-2xl border border-ouro/70 bg-carta p-1.5 shadow-2xl">
          {itens.map(([texto, icone, fazer], i) => {
            const sair = i === itens.length - 1;
            return (
              <li key={texto} className={sair ? "mt-1.5 border-t border-linha pt-1.5" : ""}>
                <button
                  type="button"
                  onClick={() => { setAberto(false); fazer(); }}
                  className={`group flex w-full cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[15px] transition-colors ${sair ? "text-red-400 hover:bg-red-500/10" : "text-[#e6e9ee] hover:bg-ouro/10 hover:text-ouro-forte"}`}
                >
                  <svg viewBox="0 0 24 24" className={`h-5 w-5 shrink-0 ${sair ? "" : "text-ouro"}`} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icone} /></svg>
                  {texto}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
