export const metadata = { title: "Recursos — MacroForge", description: "O que o MacroForge faz e como começar." };

const RECURSOS = [
  ["Toque automático", "Programe toques em qualquer ponto da tela com precisão de pixel."],
  ["Reconhecimento de imagem", "Encontra botões e elementos na tela sozinho."],
  ["Arrastar programável", "Gestos com direção, distância e velocidade do seu jeito."],
  ["Lógica condicional", "Se a imagem apareceu, faça uma coisa. Senão, faça outra."],
  ["Celular e emulador", "Funciona em Android 8 ou superior e em emuladores como BlueStacks e LDPlayer."],
  ["Salvar e carregar", "Guarde seus macros, carregue com um toque e compartilhe."],
] as const;
const PASSOS = [
  ["Crie sua conta", "Cadastre-se no site com e-mail e senha."],
  ["Escolha o plano", "Pro, Mega ou Ultra, ou comece pelo teste grátis de 3 dias."],
  ["Entre no app ou no PC", "Use o mesmo e-mail e senha do site."],
  ["Automatize", "Crie macros e deixe o app trabalhar."],
] as const;

export default function Recursos() {
  return (
    <main className="min-h-screen w-full px-5 pb-12 pt-32 lg:px-[3vw] lg:pt-28">
      <h1 className="text-3xl font-bold">O que o MacroForge faz</h1>
      <dl className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {RECURSOS.map(([t, d]) => (
          <div key={t} className="rounded-xl border border-linha bg-carta/90 p-5"><dt className="font-semibold">{t}</dt><dd className="mt-1 text-sm text-apagado">{d}</dd></div>
        ))}
      </dl>
      <h2 className="mt-10 text-2xl font-bold">Como começar</h2>
      <ol className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PASSOS.map(([t, d], i) => (
          <li key={t} className="flex gap-3"><span className="text-3xl font-bold leading-none text-ouro-forte">{i + 1}</span><div><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-apagado">{d}</p></div></li>
        ))}
      </ol>
    </main>
  );
}
