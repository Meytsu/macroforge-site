"use client";

import { useEffect, useRef } from "react";
import type { Video } from "../lib/videos";

/** O player grande por cima da página: a pessoa assiste sem sair do site. O YouTube só carrega com a janela aberta. */
export default function JanelaVideo({ video, aberto, aoFechar }: { video: Video; aberto: boolean; aoFechar: () => void }) {
  const janela = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (aberto && !janela.current?.open) janela.current?.showModal(); }, [aberto]);
  return (
    <dialog
      ref={janela}
      aria-label={`Vídeo: ${video.titulo}`}
      onClose={aoFechar}
      onClick={(e) => { if (e.target === e.currentTarget) janela.current?.close(); }}
      className="m-auto w-[min(92vw,calc(82dvh*16/9))] max-w-none bg-transparent p-1 text-white backdrop:bg-black/80"
    >
      <div className="mb-2 flex items-center justify-between">
        <p className="font-semibold">{video.titulo}</p>
        <button type="button" onClick={() => janela.current?.close()} className="cursor-pointer rounded-lg border border-linha bg-carta px-4 py-1.5 text-sm hover:border-ouro">Fechar</button>
      </div>
      {aberto && (video.id ? (
        <iframe
          className="aspect-video w-full rounded-xl border border-linha bg-black"
          src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
          title={`MacroForge: ${video.titulo}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <div className="grid aspect-video w-full place-items-center rounded-xl border border-linha bg-black text-apagado">O vídeo vai tocar aqui.</div>
      ))}
    </dialog>
  );
}
