import { IconeWindows } from "../components/Icones";
import { PC_VERSAO, URL_INSTALADOR_PC } from "../lib/pc";

export const metadata = { title: "MacroForge PC — Windows", description: "Controle vários emuladores Android pelo computador com o MacroForge PC." };

const ITENS = [
  ["Incluso no seu plano", "Todo plano ativo (Pro, Mega ou Ultra) inclui 1 computador, além dos aparelhos do app."],
  ["Emuladores à vontade", "Sem limite de emuladores no computador conectado. A conta fica em 1 computador por vez."],
  ["Mesma conta do site", "Entre com o mesmo e-mail e senha. Teste grátis de 3 dias, no app ou no PC."],
] as const;

export default function Pc() {
  return (
    <main className="min-h-screen w-full px-5 pb-12 pt-32 lg:px-[3vw] lg:pt-28">
      <h1 className="text-3xl font-bold">MacroForge PC para Windows</h1>
      <p className="mt-3 max-w-[62ch] text-lg text-[#c9ced6]">
        Controla os seus emuladores Android pelo computador e roda os macros prontos das DGs do Cabal Mobile em várias
        contas ao mesmo tempo, cada uma no seu emulador.
      </p>
      <a href={URL_INSTALADOR_PC} className="mt-6 inline-flex items-center gap-2.5 rounded-lg bg-ouro px-6 py-3 font-semibold text-[#0d1117] transition-colors hover:bg-ouro-forte"><IconeWindows />Baixar para Windows</a>
      <p className="mt-3 text-sm text-apagado">
        Versão {PC_VERSAO}. Windows 10 ou 11 (64 bits), internet e um emulador: MSI App Player, BlueStacks 5, LDPlayer 9 ou MuMu Player.
      </p>
      <dl className="mt-10 grid gap-x-8 gap-y-6 md:grid-cols-3">
        {ITENS.map(([t, d]) => (
          <div key={t} className="border-t border-ouro/50 bg-[#0d1117]/60 pt-4"><dt className="font-semibold">{t}</dt><dd className="mt-1 text-sm text-apagado">{d}</dd></div>
        ))}
      </dl>
    </main>
  );
}
