import Link from "next/link";
import CadastroRapido from "./components/CadastroRapido";
import CrieSeuMacro from "./components/CrieSeuMacro";
import { IconeAndroid, IconeWindows } from "./components/Icones";
import NovidadesPassando from "./components/NovidadesPassando";
import PlanosPassando from "./components/PlanosPassando";
import Rodape from "./components/Rodape";
import SurgirAoRolar from "./components/SurgirAoRolar";
import VideosPassando from "./components/VideosPassando";
import { HISTORICO } from "./lib/app-versoes";
import { resumoAndroid, resumoPc } from "./lib/novidades";
import { PC_CHANGELOG, PC_VERSAO } from "./lib/pc";
import { URL_PLAY_STORE } from "./lib/precos";

// A inicial cabe numa tela só no computador (sem rolar); no celular os blocos ficam um embaixo do outro.
export default function Home() {
  const nova = HISTORICO[0];
  return (
    <main className="flex min-h-dvh w-full flex-col gap-6 px-5 pb-4 pt-32 lg:gap-3 lg:pt-[4.5rem] lg:px-[3vw]">
      <div className="grid flex-1 gap-6 grid-cols-1 lg:grid-cols-2 lg:gap-4">
        <div className="flex flex-col gap-6 lg:gap-3">
        <section data-surge className="@container flex flex-1 flex-col justify-center">
          {/* Uma linha só, do tamanho da coluna; no celular ficaria miúda, então quebra na vírgula. */}
          <h1 className="text-[min(9.6cqw,2.6rem)] font-bold leading-[1.15] sm:whitespace-nowrap sm:text-[min(5.5cqw,3.25rem)]">
            Seu macro trabalha, <br className="sm:hidden" /><span className="text-ouro-forte">você descansa.</span>
          </h1>
          <p className="mt-3 max-w-[48ch] lg:[@media(max-height:800px)]:mt-2 text-base leading-relaxed text-[#c9ced6]">
            Deixe as tarefas repetitivas com o MacroForge. Comece com um macro pronto ou crie o seu em poucos toques,
            no celular ou no PC.
          </p>
          <div className="mt-5 flex flex-wrap gap-3 lg:[@media(max-height:800px)]:mt-3">
            <a href={URL_PLAY_STORE} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2.5 rounded-lg border border-ouro bg-ouro px-5 py-2.5 text-[.95rem] font-semibold text-[#0d1117] transition-colors hover:bg-ouro-forte">
              <IconeAndroid />
              Baixar para Android
            </a>
            <Link href="/pc" className="inline-flex items-center gap-2.5 rounded-lg border border-ouro/70 bg-[#0d1117]/70 px-5 py-2.5 text-[.95rem] font-semibold text-ouro-forte transition-colors hover:bg-ouro/15">
              <IconeWindows />
              Baixar para Windows
            </Link>
          </div>
        </section>
        <CrieSeuMacro />
        </div>
        <div className="flex flex-col justify-between gap-6 lg:gap-3">
          <CadastroRapido />
          <PlanosPassando />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-4">
        <NovidadesPassando
          android={{ versao: nova.versionName, itens: resumoAndroid(nova.versionName, nova.changelog) }}
          pc={{ versao: PC_VERSAO, itens: resumoPc(PC_VERSAO, PC_CHANGELOG) }}
        />
        <VideosPassando />
      </div>
      <Rodape />
      <SurgirAoRolar />
    </main>
  );
}
