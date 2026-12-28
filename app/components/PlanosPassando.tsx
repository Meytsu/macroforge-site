"use client";

import Link from "next/link";
import { APARELHOS_DO_NIVEL, NIVEIS, NOME_NIVEL, PCS_POR_PLANO, formatarPreco, precoNivel } from "../lib/precos";
import Quadro from "./Quadro";
import { useRodizio } from "./useRodizio";

const TROCA_MS = 3000;
const EM_TODOS = [`${PCS_POR_PLANO} computador`, "Todas as DGs e a TG", "Coleção e Loja DP (PC)"];

/** Os três planos lado a lado, com o destaque passando de um para o outro; tocar em um deles abre /planos com ele marcado. */
export default function PlanosPassando() {
  const { atual, setAtual, eventos } = useRodizio(NIVEIS.length, TROCA_MS);
  return (
    <Quadro titulo="Planos" link={{ href: "/planos", texto: "Ver todos", descricao: "Ver todos os planos" }} cresce className="flex flex-col" {...eventos}>
      <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
        {NIVEIS.map((n, k) => (
          <Link
            key={n}
            href={`/planos?plano=${n}`}
            data-destaque={k === atual}
            onMouseEnter={() => setAtual(k)}
            onFocus={() => setAtual(k)}
            className={`flex flex-col rounded-lg border p-3 transition-colors duration-500 lg:[@media(max-height:800px)]:py-2 ${
              k === atual ? "border-ouro bg-ouro/15" : "border-linha bg-[#0d1117]/60"
            }`}
          >
            <span className="font-semibold">{NOME_NIVEL[n]}</span>
            <span className={`whitespace-nowrap text-2xl font-bold tabular-nums lg:[@media(min-height:900px)]:text-3xl tracking-tight transition-colors duration-500 ${k === atual ? "text-ouro-forte" : "text-white"}`}>
              <span className="text-sm font-normal">R$ </span>{formatarPreco(precoNivel(n))}
              <span className="text-sm font-normal text-apagado">/mês</span>
            </span>
            <span className="mt-1 space-y-0.5 text-[.8rem] lg:[@media(min-height:900px)]:mt-2 lg:[@media(min-height:900px)]:space-y-1.5 lg:[@media(min-height:900px)]:text-sm leading-snug text-apagado">
              <Item><b className="font-semibold text-white">{APARELHOS_DO_NIVEL[n]} aparelhos</b> por vez</Item>
              {EM_TODOS.map((t) => <Item key={t}>{t}</Item>)}
            </span>
            <span className={`mt-auto pt-2 text-sm font-semibold ${k === atual ? "text-ouro-forte" : "text-[#c9ced6]"}`}>Assinar {NOME_NIVEL[n]}</span>
          </Link>
        ))}
      </div>
      {/* a garantia vale para PIX e cartão (Termos, item 7) */}
      <p className="mt-2.5 text-balance text-center text-sm text-[#e6e9ee] lg:[@media(max-height:800px)]:mt-1.5">
        <svg viewBox="0 0 24 24" className="mr-1 inline h-4 w-4 align-[-.25em] text-ouro-forte" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5" /></svg>
        <b className="font-bold text-ouro-forte">7 dias de garantia:</b> não gostou, devolvemos seu dinheiro. PIX ou cartão, sem fidelidade.
      </p>
    </Quadro>
  );
}

function Item({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex gap-1.5">
      <svg viewBox="0 0 16 16" className="mt-[.15em] h-3.5 w-3.5 shrink-0 text-ouro" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="m3 8.5 3.2 3.2L13 4.8" /></svg>
      <span>{children}</span>
    </span>
  );
}
