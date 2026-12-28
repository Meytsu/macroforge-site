"use client";

import { useRef, useState } from "react";
import { VIDEOS } from "../lib/videos";
import Quadro from "./Quadro";
import { useRodizio } from "./useRodizio";

const DESLIZA = "transition-[translate,opacity,visibility] duration-700 ease-[cubic-bezier(.65,0,.2,1)] motion-reduce:transition-none";

/**
 * Os vídeos passando; o clique abre o player grande por cima da página. As capas e os textos ficam todos montados e só
 * deslizam: trocar o elemento a cada vez recarregava a capa e a passagem piscava.
 */
export default function VideosPassando() {
  const [aberto, setAberto] = useState(false);
  const janela = useRef<HTMLDialogElement>(null);
  const { atual, setAtual, eventos } = useRodizio(VIDEOS.length, 6000, aberto);
  const video = VIDEOS[atual];

  function assistir() {
    setAberto(true);
    janela.current?.showModal();
  }

  return (
    <Quadro titulo="Vídeos" link={{ href: "/videos", texto: "Ver todos", descricao: "Ver todos os vídeos" }} {...eventos}>
      <div className="flex h-full flex-col gap-4 sm:flex-row sm:gap-5">
        <button
          type="button"
          onClick={assistir}
          aria-label={`Assistir: ${video.titulo}`}
          className="group relative aspect-video w-full shrink-0 cursor-pointer self-center overflow-hidden rounded-lg border border-linha bg-black sm:w-[52%] lg:w-[max(12rem,min(52%,calc((100dvh-40.5rem)*16/9)))]"
        >
          <span className={`flex h-full ${DESLIZA}`} style={{ translate: `${-100 * atual}% 0` }}>
            {VIDEOS.map((v) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={v.id} src={`https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg`} alt="" className="h-full w-full shrink-0 object-cover" />
            ))}
          </span>
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-ouro text-[#0d1117] shadow-lg transition-colors group-hover:bg-ouro-forte">
              <svg viewBox="0 0 24 24" className="ml-0.5 h-6 w-6" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" /></svg>
            </span>
          </span>
        </button>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="grid overflow-hidden">
            {VIDEOS.map((v, i) => (
              // o texto que sai some antes de o outro entrar: os dois juntos ficariam ilegíveis
              <div key={v.id} style={{ translate: `${(i - atual) * 40}px 0`, transitionDuration: i === atual ? "400ms" : "200ms", transitionDelay: i === atual ? "300ms" : "0ms" }} className={`[grid-area:1/1] ${DESLIZA} ${i === atual ? "" : "invisible opacity-0"}`}>
                <h3 className="font-semibold">{v.titulo}</h3>
                <p className="mt-1 text-sm text-apagado">{v.resumo}</p>
              </div>
            ))}
          </div>
          <div className="mt-auto flex justify-end pt-3">
            <div className="flex">
              {VIDEOS.map((v, i) => (
                <button key={v.id} type="button" aria-label={v.titulo} aria-pressed={i === atual} onClick={() => setAtual(i)} className="grid h-7 w-7 cursor-pointer place-items-center">
                  <span className={`h-2.5 rounded-full transition-all duration-700 ${i === atual ? "w-5 bg-ouro" : "w-2.5 bg-white/30"}`} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <dialog
        ref={janela}
        aria-label={`Vídeo: ${video.titulo}`}
        onClose={() => setAberto(false)}
        onClick={(e) => { if (e.target === e.currentTarget) janela.current?.close(); }}
        className="m-auto w-[min(92vw,calc(82dvh*16/9))] max-w-none bg-transparent p-1 text-white backdrop:bg-black/80"
      >
        <div className="mb-2 flex items-center justify-between">
          <p className="font-semibold">{video.titulo}</p>
          <button type="button" onClick={() => janela.current?.close()} className="cursor-pointer rounded-lg border border-linha bg-carta px-4 py-1.5 text-sm hover:border-ouro">Fechar</button>
        </div>
        {aberto && (
          <iframe
            className="aspect-video w-full rounded-xl border border-linha bg-black"
            src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
            title={`MacroForge: ${video.titulo}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        )}
      </dialog>
    </Quadro>
  );
}
