"use client";

import { useState } from "react";
import type { Video } from "../lib/videos";

/** A capa do vídeo; o player do YouTube só carrega no clique (a página abre mais leve). */
export default function VideoYoutube({ video }: { video: Video }) {
  const [tocando, setTocando] = useState(false);
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-linha bg-black">
      {tocando ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
          title={`MacroForge: ${video.titulo}`}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setTocando(true)} className="group absolute inset-0 cursor-pointer" aria-label={`Assistir: ${video.titulo}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`} alt="" className="h-full w-full object-cover" />
          <span className="absolute inset-0 grid place-items-center bg-black/20 transition-colors group-hover:bg-black/5">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-ouro text-[#0d1117] shadow-lg transition-colors group-hover:bg-ouro-forte">
              <svg viewBox="0 0 24 24" className="ml-1 h-8 w-8" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z" /></svg>
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
