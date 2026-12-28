import { HISTORICO } from "../lib/app-versoes";
import { PC_CHANGELOG, PC_VERSAO } from "../lib/pc";
import { ITENS_DA_ATUAL, PC_ANTERIORES } from "../lib/pc-versoes";
import { IconeAndroid, IconeWindows } from "../components/Icones";
import Quadro from "../components/Quadro";
import SurgirAoRolar from "../components/SurgirAoRolar";

export const metadata = {
  title: "Novidades — MacroForge",
  description: "O que mudou em cada versão do app Android e do programa para Windows.",
};

type Release = {
  versao: string;
  data?: string;
  destaque?: string;
  novidades?: string[];
};

// Versões do app (1.0.1 em diante): vêm de app/lib/app-versoes.ts — a mesma lista que o app mostra na tela Sobre.
// Para uma versão nova, edite SÓ aquele arquivo. Aqui embaixo fica apenas o lançamento (v1.0).
const lancamento: Release[] = [
  {
    versao: "1.0",
    data: "Lançamento — junho de 2026",
    destaque: "Primeiro lançamento na Play Store",
    novidades: [
      "Editor visual de macros com crosshair (mira) e lupa de pixel",
      "Toque, Toque longo, Arrastar, Segurar + Arrastar e Espera",
      "Localizar Imagem e Localizar Pixel na tela (com OpenCV)",
      "Blocos SE (IF) e Repetir (LOOP) com sub-ações aninhadas",
      "Lista de Execução pra rodar múltiplos macros em sequência",
      "5 macros prontos pra Cabal Mobile (DG Cabal, B1F, Ovo Chocado, Selo da Escuridão, Tropa dos Soldados, Parte do Mapa)",
      "Configurações de padrões pra novas ações (delay, semelhança, tolerância, etc.)",
      "Tema claro e escuro com toggle no menu",
      "Pausa automática quando aparece notificação",
      "Auto-save dos macros enquanto edita",
      "Renomear macros e listas direto na home",
      "Exportar/importar macros via arquivo .mf",
      "Suporte ao Razr dobrado (interna ↔ externa) com fallback automático",
    ],
  },
];

const android: Release[] = [
  ...HISTORICO.map((v) => ({ versao: v.versionName, data: v.data, novidades: v.changelog })),
  ...lancamento,
];

const windows: Release[] = [
  { versao: PC_VERSAO, novidades: PC_CHANGELOG.slice(0, ITENS_DA_ATUAL) },
  ...PC_ANTERIORES,
];

function Coluna({ titulo, Icone, versoes }: { titulo: string; Icone: () => React.ReactNode; versoes: Release[] }) {
  return (
    <section aria-label={titulo} className="min-w-0">
      <h2 className="flex items-center gap-2.5 text-xl font-bold text-ouro-forte"><Icone />{titulo}</h2>
      <div className="mt-4 space-y-5">
        {versoes.map((v, i) => (
          <Quadro
            key={v.versao}
            titulo={v.versao}
            destaque={i === 0}
            canto={i === 0 ? { texto: "Versão atual", cheio: true } : v.data ? { texto: v.data } : undefined}
          >
            {i === 0 && v.data && <p className="mb-2 text-sm text-apagado">{v.data}</p>}
            {v.destaque && <p className="mb-2 font-semibold">{v.destaque}</p>}
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-[#d5d9e0] marker:text-ouro">
              {v.novidades?.map((n) => <li key={n}>{n}</li>)}
            </ul>
          </Quadro>
        ))}
      </div>
    </section>
  );
}

export default function Novidades() {
  return (
    <main className="min-h-screen w-full px-5 pb-12 pt-32 lg:px-[3vw] lg:pt-24">
      <h1 className="text-3xl font-bold">Novidades</h1>
      <p className="mt-1 text-apagado">O que mudou em cada versão.</p>
      <div className="mt-7 grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-6">
        <Coluna titulo="Android" Icone={IconeAndroid} versoes={android} />
        <Coluna titulo="Windows" Icone={IconeWindows} versoes={windows} />
      </div>
      <SurgirAoRolar />
    </main>
  );
}
