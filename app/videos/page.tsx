import VideoYoutube from "../components/VideoYoutube";
import { VIDEOS } from "../lib/videos";

export const metadata = { title: "Vídeos — MacroForge", description: "Vídeos do MacroForge: apresentação e tutoriais." };

export default function Videos() {
  return (
    <main className="min-h-screen w-full px-5 pb-12 pt-32 lg:px-[3vw] lg:pt-28">
      <h1 className="text-3xl font-bold">Vídeos</h1>
      <p className="mt-2 text-apagado">Conheça o app e aprenda a montar seus macros.</p>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {VIDEOS.map((v) => (
          <article key={v.id}>
            <VideoYoutube video={v} />
            <h2 className="mt-3 text-lg font-semibold">{v.titulo}</h2>
            <p className="text-sm text-apagado">{v.resumo}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
