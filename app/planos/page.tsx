"use client";

import { Suspense, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  NIVEIS, NOME_NIVEL, APARELHOS_DO_NIVEL, PCS_POR_PLANO, DIAS_DO_PLANO, precoNivel, formatarPreco,
  VENDA_PELO_SITE_ATIVA, URL_PLAY_STORE, ehNivelValido, type NivelId,
} from "@/app/lib/precos";
import { abrirJanela } from "../components/Janela";
import Quadro from "../components/Quadro";
import Rodape from "../components/Rodape";
import SurgirAoRolar from "../components/SurgirAoRolar";
import { useRodizio } from "../components/useRodizio";

// SEM PREÇO AQUI. Todo valor vem de app/lib/precos.ts — a MESMA função que o /api/checkout cobra e o /api/webhook
// confere. ADR-MF-XCROSS-022 (2026-11-22): só mensal, tudo incluído; o plano só muda a quantidade de aparelhos.

// Sessão do login (sessionStorage), lida como no /painel: useSyncExternalStore em vez de setState dentro do
// useEffect (regra react-hooks/set-state-in-effect). No servidor não existe sessionStorage → null.
const semAssinatura = () => () => {};
const lerSessao = () => sessionStorage.getItem("macroforge_session");

function tokenDaSessao(guardada: string | null): string | null {
  if (!guardada) return null;
  try {
    const t = JSON.parse(guardada)?.token;
    return typeof t === "string" && t ? t : null;
  } catch {
    return null;
  }
}

const ITENS = [
  `${PCS_POR_PLANO} computador com o MacroForge PC`,
  "Todas as DGs e a TG, no app e no PC",
  "Coleção e Loja de DP no PC (no app, em breve)",
];
const MAIS_APARELHOS = Math.max(...Object.values(APARELHOS_DO_NIVEL));

const forte = (s: string) => <b className="font-semibold text-white">{s}</b>;
type Explicacao = { titulo: string; icone: string; texto: React.ReactNode };
const PAGAMENTO: Explicacao[] = [
  { titulo: "PIX ou cartão", icone: "M3 6h18v12H3zM3 10h18M7 15h4", texto: <>Pagamento seguro pelo {forte("Mercado Pago")}. É mensal e {forte("não renova sozinho")}.</> },
  { titulo: "Já tem um plano?", icone: "M20 12a8 8 0 1 1-2.5-5.8M20 3v4h-4M12 8v4l3 2", texto: <>O mesmo plano {forte(`soma ${DIAS_DO_PLANO} dias`)}. Um diferente {forte("começa quando o atual terminar")}.</> },
  { titulo: "Uma conta para tudo", icone: "M2 5h13v9H2zM6 18h5M8.5 14v4M17 9h5v11h-5zM19 17.5h1", texto: <>O mesmo e-mail e senha entram no site, no app e no <Link href="/pc" className="text-ouro-forte hover:underline">MacroForge PC</Link>.</> },
  { titulo: "7 dias de garantia", icone: "M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5", texto: <>Não gostou? {forte("Devolvemos seu dinheiro.")}</> },
];
const PELO_APP: Explicacao[] = [
  { titulo: "Instale", icone: "M12 3v12M7 10l5 5 5-5M4 20h16", texto: <>Baixe o MacroForge pela {forte("Google Play")}.</> },
  { titulo: "Entre", icone: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 3.5-6 8-6s8 2 8 6", texto: <>Use a {forte("mesma conta")} que você usa aqui no site.</> },
  { titulo: "Assine", icone: "M3 6h18v12H3zM3 10h18M7 15h4", texto: <>Abra {forte("Planos")} dentro do app e escolha o seu.</> },
  { titulo: "Já assina?", icone: "M12 3l8 3v6c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V6z", texto: <>Veja o seu plano em <Link href="/painel" className="text-ouro-forte hover:underline">Minha conta</Link>.</> },
];

// As dúvidas de quem está para pagar. As mesmas respostas da Ajuda (/faq), mais curtas: ao mudar uma, mude a outra.
const DUVIDAS: [string, React.ReactNode][] = [
  ["Paguei. Quando o plano começa?", <>Assim que o pagamento é {forte("aprovado")}, o plano entra sozinho na sua conta. Não tem chave para digitar.</>],
  ["O plano renova sozinho?", <>Comprado no site, {forte("não")}: vale {DIAS_DO_PLANO} dias e acaba. Pela Google Play, renova todo mês até você cancelar.</>],
  ["Dá para parcelar no cartão?", <>Não. O pagamento é {forte("à vista")}, no PIX ou no cartão.</>],
  ["Como peço o dinheiro de volta?", <><Link href="/suporte" className="text-ouro-forte hover:underline">Fale com o suporte</Link> em até {forte("7 dias")} da compra. Devolvemos o valor inteiro.</>],
  ["Posso testar antes de pagar?", <>Sim. São {forte("3 dias grátis")} com tudo liberado, em 1 celular e 1 computador.</>],
];

/** As dúvidas passando sozinhas, uma aberta por vez. Depois que a pessoa escolhe uma, param: ela está lendo. */
function Duvidas() {
  const [escolheu, setEscolheu] = useState(false);
  const { atual, setAtual, eventos } = useRodizio(DUVIDAS.length, 6000, escolheu);
  return (
    <Quadro titulo="Dúvidas" link={{ href: "/faq", texto: "Ver todas", descricao: "Ver todas as dúvidas na Ajuda" }} className="flex flex-col" style={{ "--ordem": 5 } as React.CSSProperties} {...eventos}>
      <div className="flex flex-1 flex-col justify-between gap-2 pt-1 lg:gap-1.5">
        {DUVIDAS.map(([pergunta, resposta], i) => {
          const aberta = i === atual;
          return (
            <div key={pergunta} className={`rounded-lg border bg-[#0d1117]/60 transition-colors duration-500 ${aberta ? "border-ouro/50" : "border-linha"}`}>
              <h3>
                <button
                  type="button"
                  aria-expanded={aberta}
                  aria-controls={`duvida-${i}`}
                  onClick={() => { setEscolheu(true); setAtual(aberta ? -1 : i); }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left font-semibold transition-colors duration-500 lg:[@media(max-height:800px)]:py-1.5 lg:[@media(max-height:800px)]:text-sm ${aberta ? "text-ouro-forte" : ""}`}
                >
                  {pergunta}
                  <svg viewBox="0 0 16 16" className={`h-4 w-4 shrink-0 text-ouro transition-transform duration-500 ${aberta ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3.5 6 4.5 4.5L12.5 6" /></svg>
                </button>
              </h3>
              <div id={`duvida-${i}`} className={`grid transition-[grid-template-rows,opacity,visibility] duration-500 ease-in-out motion-reduce:transition-none ${aberta ? "grid-rows-[1fr]" : "invisible grid-rows-[0fr] opacity-0"}`}>
                <div className="overflow-hidden">
                  <p className="-mt-1 px-3.5 pb-2.5 text-sm leading-snug text-[#d5d9e0] xl:[@media(min-height:900px)]:text-base lg:[@media(max-height:800px)]:pb-2">{resposta}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </Quadro>
  );
}

const pedirEntrada = (nivel: NivelId) => abrirJanela("entrar", "", `Entre na sua conta para assinar o ${NOME_NIVEL[nivel]}.`);

/** Um celular por aparelho do maior plano; os que o plano marcado dá ficam acesos. */
function Aparelhos({ quantos }: { quantos: number }) {
  return (
    <div aria-hidden="true" className="flex gap-1.5">
      {Array.from({ length: MAIS_APARELHOS }, (_, i) => (
        <svg key={i} viewBox="0 0 14 22" className={`h-7 w-auto transition-colors duration-300 xl:[@media(min-height:900px)]:h-10 ${i < quantos ? "text-ouro-forte" : "text-white/15"}`}>
          <rect x="1" y="1" width="12" height="20" rx="2.5" fill="currentColor" fillOpacity={i < quantos ? 0.2 : 0} stroke="currentColor" strokeWidth="1.5" />
          <path d="M5.5 18h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      ))}
    </div>
  );
}

function Item({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 border-t border-white/10 py-2 lg:[@media(max-height:800px)]:py-1.5">
      <svg viewBox="0 0 16 16" className="h-4 w-4 shrink-0 text-ouro" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="m3 8.5 3.2 3.2L13 4.8" /></svg>
      <span>{children}</span>
    </li>
  );
}

// O plano marcado mora no endereço (?plano=mega): vem do clique no início e continua marcado depois de entrar na conta.
function PlanoDoEndereco() {
  const busca = useSearchParams();
  const pedido = busca.get("plano");
  return <Planos nivel={ehNivelValido(pedido) ? pedido : "pro"} modoTeste={busca.has("teste")} />;
}

export default function PlanosPage() {
  return <Suspense fallback={<Planos nivel="pro" modoTeste={false} />}><PlanoDoEndereco /></Suspense>;
}

function Planos({ nivel: marcado, modoTeste }: { nivel: NivelId; modoTeste: boolean }) {
  const guardada = useSyncExternalStore(semAssinatura, lerSessao, () => null);
  const token = tokenDaSessao(guardada);
  // /planos?teste mostra os botões de compra com a venda desligada (teste controlado do Mercado Pago — o /api/checkout
  // só aceita os e-mails da lista de teste do servidor; para os outros a compra é recusada do mesmo jeito)
  const [comprando, setComprando] = useState<NivelId | null>(null);
  const [error, setError] = useState("");

  async function comprar(nivel: NivelId) {
    if (!token) {
      pedirEntrada(nivel);
      return;
    }
    setComprando(nivel);
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ nivel }),
      });
      const data = await res.json().catch(() => ({}));
      if (data.precisaLogin) {
        setComprando(null);
        pedirEntrada(nivel);
        return;
      }
      if (data.precisaCadastro) {
        setComprando(null);
        abrirJanela("cadastro");
        return;
      }
      if (!res.ok || !data.checkout_url) {
        setError(data.error || "Não foi possível iniciar o pagamento. Tente novamente.");
        setComprando(null);
        return;
      }
      window.location.assign(data.checkout_url);
    } catch {
      setError("Erro ao conectar. Tente novamente.");
      setComprando(null);
    }
  }

  // No celular o balão muda de lugar ao trocar de plano: a rolagem compensa, para o plano tocado não fugir do dedo.
  const lista = useRef<HTMLDivElement>(null);
  const topoAntes = useRef<number | null>(null);
  const topoDe = (n: NivelId) => lista.current?.querySelector(`[data-plano="${n}"]`)?.getBoundingClientRect().top ?? 0;
  useLayoutEffect(() => {
    if (topoAntes.current !== null) window.scrollBy({ top: topoDe(marcado) - topoAntes.current, behavior: "instant" });
    topoAntes.current = null;
  }, [marcado]);

  function marcar(n: NivelId) {
    topoAntes.current = topoDe(n);
    setError("");
    const endereco = new URL(window.location.href);
    endereco.searchParams.set("plano", n);
    window.history.replaceState(null, "", endereco);
  }

  // VENDA PELO SITE DESLIGADA: a tela não sai do ar — mostra os planos e manda assinar pelo app.
  // A recusa de verdade está no /api/checkout: esta tela é conveniência, não trava.
  const peloApp = !VENDA_PELO_SITE_ATIVA && !modoTeste;
  const posicao = NIVEIS.indexOf(marcado);
  const aparelhos = APARELHOS_DO_NIVEL[marcado];
  const botao = "block w-full rounded-lg bg-ouro py-3 text-center text-lg font-bold text-[#0d1117] transition-colors hover:bg-ouro-forte disabled:opacity-60 lg:[@media(max-height:800px)]:py-2.5";

  // No computador cabe numa tela só: metade para os planos, metade para as explicações. No celular o balão abre embaixo
  // do plano marcado e o resto vem depois.
  return (
    <main className="flex min-h-dvh w-full flex-col gap-6 px-5 pb-4 pt-32 text-white [overflow-anchor:none] lg:gap-4 lg:px-[3vw] lg:pt-[5.5rem]">
      <h1 className="sr-only">Planos do MacroForge</h1>
      <div className="flex flex-1 flex-col gap-6 lg:grid lg:grid-rows-2 lg:gap-4">
      <div ref={lista} role="radiogroup" aria-label="Escolha o plano" className="grid grid-cols-1 gap-4 lg:grid-cols-[2fr_3fr] lg:grid-rows-3 lg:gap-x-8 lg:gap-y-3">
        {NIVEIS.map((n, k) => (
          <label
            key={n}
            data-plano={n}
            data-surge
            style={{ order: k * 2, "--ordem": k } as React.CSSProperties}
            className={`relative flex cursor-pointer items-center justify-between gap-4 rounded-xl border px-5 py-4 transition-colors duration-300 lg:py-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-ouro-forte lg:px-7 ${
              n === marcado ? "border-ouro bg-[#1d1a10]/95" : "border-linha bg-carta/90 hover:border-ouro/50"
            }`}
          >
            <input type="radio" name="plano" value={n} checked={n === marcado} onChange={() => marcar(n)} className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0" />
            <span>
              <span className={`block text-xl font-bold lg:text-2xl ${n === marcado ? "text-ouro-forte" : ""}`}>{NOME_NIVEL[n]}</span>
              <span className="text-sm text-apagado lg:text-base">{APARELHOS_DO_NIVEL[n]} aparelhos</span>
            </span>
            <span className="whitespace-nowrap text-2xl font-bold tabular-nums tracking-tight lg:text-3xl">
              <span className="text-sm font-normal">R$ </span>{formatarPreco(precoNivel(n))}
              <span className="text-sm font-normal tracking-normal text-apagado">/mês</span>
            </span>
          </label>
        ))}

        <section
          aria-live="polite"
          aria-label={`Plano ${NOME_NIVEL[marcado]}`}
          data-surge
          style={{ order: posicao * 2 + 1, "--ordem": 3, "--linha": posicao } as React.CSSProperties}
          className="comentario relative rounded-2xl border border-ouro/70 bg-carta p-5 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:px-7 lg:py-5 lg:[@media(max-height:800px)]:py-3.5"
        >
          <div key={marcado} className="troca-plano flex h-full flex-col gap-4 lg:[@media(max-height:800px)]:gap-2.5">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
              <div>
                <h2 className="text-2xl font-bold lg:text-3xl">{NOME_NIVEL[marcado]}</h2>
                <p className="mt-1 text-apagado">
                  Cada aparelho sai por {forte(`R$ ${formatarPreco(precoNivel(marcado) / aparelhos)}`)} por mês.
                </p>
              </div>
              <Aparelhos quantos={aparelhos} />
            </div>
            <ul className="grid flex-1 grid-cols-1 text-[.95rem] lg:grid-cols-2 lg:gap-x-8 lg:text-sm text-[#c9ced6] xl:[@media(min-height:900px)]:text-lg">
              <Item>{forte(`${aparelhos} aparelhos`)} ao mesmo tempo</Item>
              {ITENS.map((texto) => <Item key={texto}>{texto}</Item>)}
            </ul>
            {error && <p role="alert" className="text-center text-red-400">{error}</p>}
            {peloApp ? (
              <a href={URL_PLAY_STORE} target="_blank" rel="noopener noreferrer" className={botao}>Assinar pelo app</a>
            ) : (
              <button type="button" onClick={() => comprar(marcado)} disabled={comprando !== null} className={`cursor-pointer disabled:cursor-wait ${botao}`}>
                {comprando ? "Redirecionando..." : `Assinar ${NOME_NIVEL[marcado]}`}
              </button>
            )}
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-4">
      <Quadro titulo={peloApp ? "Assine pelo aplicativo" : "Como funciona"} className="flex flex-col" style={{ "--ordem": 4 } as React.CSSProperties}>
        <dl className="grid flex-1 grid-cols-1 gap-3 pt-1 sm:grid-cols-2 lg:gap-2.5">
          {(peloApp ? PELO_APP : PAGAMENTO).map(({ titulo, icone, texto }) => (
            <div key={titulo} className="grid grid-cols-[auto_1fr] grid-rows-[auto_auto] content-center gap-x-3.5 rounded-lg border border-linha bg-[#0d1117]/60 p-3.5 lg:[@media(max-height:800px)]:py-2">
              <span aria-hidden="true" className="row-span-2 grid h-11 w-11 place-items-center rounded-lg border border-ouro/40 bg-ouro/10 text-ouro-forte lg:max-xl:hidden">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icone} /></svg>
              </span>
              <dt className="col-start-2 font-semibold lg:max-xl:col-span-2 lg:max-xl:col-start-1">{titulo}</dt>
              <dd className="col-start-2 mt-0.5 text-sm leading-snug text-[#c9ced6] xl:[@media(min-height:900px)]:text-base lg:max-xl:col-span-2 lg:max-xl:col-start-1">{texto}</dd>
            </div>
          ))}
        </dl>
      </Quadro>
      <Duvidas />
      </div>
      </div>
      <Rodape />
      <SurgirAoRolar />
    </main>
  );
}
