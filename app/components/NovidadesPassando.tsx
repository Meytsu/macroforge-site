"use client";

import { IconeAndroid, IconeWindows } from "./Icones";
import Quadro from "./Quadro";
import { useRodizio } from "./useRodizio";

type Lado = { versao: string; itens: string[] };

/** Novidades do app e do programa do PC, uma de cada vez. Os dois ocupam o mesmo espaço: a página não pula na troca. */
export default function NovidadesPassando({ android, pc }: { android: Lado; pc: Lado }) {
  const lados = [
    { nome: "Android", Icone: IconeAndroid, ...android },
    { nome: "PC", Icone: IconeWindows, ...pc },
  ];
  const { atual, setAtual, eventos } = useRodizio(lados.length, 6000);
  return (
    <Quadro titulo="Novidades" link={{ href: "/changelog", texto: "Ver todas", descricao: "Ver todas as novidades" }} {...eventos}>
      <div className="flex">
        <div className="flex gap-1 rounded-lg bg-white/5 p-1">
          {lados.map(({ nome, Icone, versao }, i) => (
            <button
              key={nome}
              type="button"
              aria-pressed={i === atual}
              onClick={() => setAtual(i)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-md px-2.5 py-1 text-sm font-semibold transition-colors ${
                i === atual ? "bg-ouro text-[#0d1117]" : "text-apagado hover:text-white"
              }`}
            >
              <Icone />{nome} {versao}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 grid lg:[@media(max-height:800px)]:mt-2">
        {lados.map(({ nome, itens }, i) => (
          <ul
            key={nome}
            className={`list-disc space-y-1.5 pl-5 text-[.95rem] leading-snug text-[#d5d9e0] transition-opacity duration-500 marker:text-ouro lg:[@media(max-height:800px)]:space-y-1 lg:[@media(max-height:800px)]:text-sm [grid-area:1/1] ${i === atual ? "" : "invisible opacity-0"}`}
          >
            {itens.map((t, k) => (
              // do 4º em diante só onde a tela é alta e sobra espaço
              <li key={t} className={k < 3 ? "" : "lg:[@media(max-height:800px)]:hidden"}>{t}</li>
            ))}
          </ul>
        ))}
      </div>
    </Quadro>
  );
}
