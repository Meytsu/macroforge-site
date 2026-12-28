"use client";

import Image from "next/image";
import { useState } from "react";
import { VIDEO_ASSINAR } from "../lib/videos";
import JanelaVideo from "./JanelaVideo";

/** Sem o vídeo pronto, a coluna só existe na prévia (npm run dev), com uma capa provisória. Publicado, ela não aparece. */
export const TEM_COMO_ASSINAR = Boolean(VIDEO_ASSINAR.id) || process.env.NODE_ENV === "development";

/** O caminho da compra em vídeo, ao lado dos planos. Discreto de propósito: o botão dourado é o de assinar. */
export default function ComoAssinar() {
  const [aberto, setAberto] = useState(false);
  return (
    <aside aria-labelledby="como-assinar" data-surge style={{ "--ordem": 4 } as React.CSSProperties} className="flex min-w-0 flex-col gap-3 rounded-xl border border-linha bg-carta/90 p-4 lg:[@media(max-height:800px)]:gap-2 lg:[@media(max-height:800px)]:p-3">
      <button type="button" onClick={() => setAberto(true)} aria-label={`Assistir: ${VIDEO_ASSINAR.titulo}`} className="group relative aspect-video w-full cursor-pointer overflow-hidden rounded-lg border border-linha bg-black lg:aspect-auto lg:min-h-28 lg:flex-1">
        {VIDEO_ASSINAR.id ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`https://i.ytimg.com/vi/${VIDEO_ASSINAR.id}/maxresdefault.jpg`} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <span className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_center,#3a2d08,#0d1117_70%)]">
            <Image src="/escudo.webp" alt="" width={222} height={256} className="h-3/4 w-auto opacity-35" />
            <span className="absolute left-2 top-2 rounded-full bg-black/60 px-2.5 py-0.5 text-xs text-[#c9ced6]">Capa provisória</span>
          </span>
        )}
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid h-12 w-12 place-items-center rounded-full border border-ouro bg-[#0d1117]/80 text-ouro-forte transition-colors group-hover:bg-ouro group-hover:text-[#0d1117]">
            <svg viewBox="0 0 24 24" className="ml-0.5 h-6 w-6" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" /></svg>
          </span>
        </span>
      </button>
      <div>
        <h2 id="como-assinar" className="font-semibold xl:[@media(min-height:900px)]:text-lg">{VIDEO_ASSINAR.titulo}</h2>
        <p className="text-sm leading-snug text-[#c9ced6]">{VIDEO_ASSINAR.resumo}</p>
      </div>
      <JanelaVideo video={VIDEO_ASSINAR} aberto={aberto} aoFechar={() => setAberto(false)} />
    </aside>
  );
}
