import Link from "next/link";

type LinkDoCanto = { href: string; texto: string; descricao: string };

/**
 * O lugar de uma etiqueta na borda de cima. O fundo do cartão começa na linha (no meio da etiqueta) e só pinta POR FORA
 * dela, com uma sombra cheia (1 px mais larga de cada lado, para não abrir fresta com a linha): por dentro a etiqueta fica de uma cor só, a do papel de parede.
 */
function Encaixe({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative block">
      <span aria-hidden="true" className="absolute inset-0 -mx-px px-px [clip-path:inset(calc(50%+2px)_0_0_0)]">
        <span className="block h-full rounded-full shadow-[0_0_0_2rem_rgb(22_27_34/.9)]" />
      </span>
      {children}
    </span>
  );
}

/**
 * Cartão com o título encaixado na borda, como os quadros do MacroForge PC ("Entradas", "Playlist"). `link` fica no
 * canto direito da mesma borda, e `canto` é o mesmo lugar só com um texto (`cheio` = etiqueta dourada); `cresce` ocupa a altura que sobrar na coluna.
 *
 * A borda de cima é feita em pedaços (canto, título, linha, link, canto): ela se abre de verdade em volta dos textos,
 * sem nenhum fundo por trás deles. O título e o link têm a própria borda arredondada, que a linha encontra no meio.
 */
export default function Quadro({ titulo, destaque = false, cresce = false, link, canto, className = "", children, ...resto }: {
  titulo: string; destaque?: boolean; cresce?: boolean; link?: LinkDoCanto; canto?: { texto: string; cheio?: boolean };
} & React.ComponentProps<"section">) {
  const temCanto = Boolean(link || canto);
  const cor = destaque ? "border-ouro" : "border-linha";
  const topo = destaque ? "border-t-2" : "border-t";
  const linha = `h-1/2 self-end bg-carta/90 ${cor} ${topo}`;
  return (
    <section aria-label={titulo} data-quadro data-surge className={`relative flex min-w-0 flex-col ${cresce ? "flex-1" : ""}`} {...resto}>
      <div className={`relative flex ${destaque ? "h-8" : "h-[26px]"}`}>
        <span className={`${linha} rounded-tl-xl ${destaque ? "border-l-2" : "border-l"} ${temCanto ? "w-3.5 sm:w-auto sm:flex-1" : "flex-1"}`} />
        <Encaixe>
          <h2 className={`relative flex h-full items-center whitespace-nowrap rounded-full border px-3 leading-none sm:px-4 ${destaque ? "border-2 border-ouro text-lg font-bold text-ouro-forte sm:text-xl" : "border-linha text-[15px] font-semibold"}`}>{titulo}</h2>
        </Encaixe>
        <span className="flex flex-1">
          <span className={`${linha} flex-1 ${temCanto ? "" : `rounded-tr-xl ${destaque ? "border-r-2" : "border-r"}`}`} />
          {link && (
            <Encaixe>
              <Link href={link.href} aria-label={link.descricao} className="relative flex h-full items-center whitespace-nowrap rounded-full border border-ouro/50 px-3 text-[13px] leading-none text-ouro-forte transition-colors hover:border-ouro-forte hover:bg-ouro/15">
                {link.texto}
              </Link>
            </Encaixe>
          )}
          {canto && (
            <Encaixe>
              <span className={`relative flex h-full items-center whitespace-nowrap rounded-full border px-3 text-[13px] leading-none ${canto.cheio ? "border-ouro bg-ouro font-bold text-[#0d1117] sm:px-4 sm:text-sm" : "border-linha text-[#c9ced6]"}`}>
                {canto.texto}
              </span>
            </Encaixe>
          )}
          {temCanto && <span className={`${linha} w-3.5 rounded-tr-xl ${destaque ? "border-r-2" : "border-r"}`} />}
        </span>
      </div>
      <div
        className={`relative flex-1 rounded-b-xl bg-carta/90 px-4 pb-4 pt-2 lg:[@media(max-height:800px)]:pb-3 lg:[@media(max-height:800px)]:pt-1 ${cor} ${
          destaque ? "border-x-2 border-b-2" : "border-x border-b"
        } ${className}`}
      >
        {children}
      </div>
    </section>
  );
}
