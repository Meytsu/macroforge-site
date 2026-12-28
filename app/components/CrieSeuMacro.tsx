import Quadro from "./Quadro";

// As ações do editor do app, com o nome que elas têm lá.
const ACOES = [
  ["Toque", "Curto, longo ou segurar"],
  ["Arrastar", "Direção e velocidade"],
  ["Localizar imagem", "Acha e toca no botão"],
  ["Localizar pixel", "Acha o ponto pela cor"],
  ["SE e SENÃO", "Decide pelo que vê na tela"],
  ["Repetir", "Refaz quantas vezes quiser"],
] as const;

export default function CrieSeuMacro() {
  return (
    <Quadro titulo="Crie o seu próprio macro" link={{ href: "/recursos", texto: "Ver todos", descricao: "Ver todos os recursos" }}>
      <ul className="grid grid-cols-2 gap-2 lg:grid-cols-3">
        {ACOES.map(([t, d], i) => (
          <li key={t} style={{ "--vez": i } as React.CSSProperties} className="passo relative rounded-lg border border-linha bg-[#0d1117]/60 px-3 py-2 lg:[@media(max-height:800px)]:py-1.5">
            <p className="text-sm font-semibold">{t}</p>
            <p className="text-xs leading-snug text-apagado lg:max-xl:hidden">{d}</p>
          </li>
        ))}
      </ul>
      <p className="mt-2.5 text-center text-xs text-apagado lg:[@media(max-height:800px)]:mt-1.5">
        Funciona em qualquer app do Android.
      </p>
    </Quadro>
  );
}
