"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useEffectEvent, useRef } from "react";

type Nome = "entrar" | "cadastro" | "dados" | "senha" | "meus-planos" | "confirmar";
type Pedido = { nome: Nome | null; email: string; aviso?: string };
const EVENTO = "mf-janela";
const SAIDA_MS = 220; // a mesma duração do [data-saindo] no globals.css

/** Abre a janela por cima da página atual, com o e-mail já escrito se houver. `aviso` diz por que ela abriu. */
export function abrirJanela(nome: Nome, email = "", aviso = "") {
  window.dispatchEvent(new CustomEvent<Pedido>(EVENTO, { detail: { nome, email, aviso } }));
}

/** Fecha, animada, a janela que estiver aberta. */
export function fecharJanelas() {
  window.dispatchEvent(new CustomEvent<Pedido>(EVENTO, { detail: { nome: null, email: "" } }));
}

export function BotaoJanela({ nome, email, children, className = "text-amber-500 hover:underline", ancora = false }: {
  nome: Nome; email?: string; children: React.ReactNode; className?: string; ancora?: boolean;
}) {
  return <button type="button" data-ancora={ancora ? nome : undefined} onClick={() => abrirJanela(nome, email)} className={`cursor-pointer ${className}`}>{children}</button>;
}

/** Depois de entrar ou criar a conta: quem estava escolhendo um plano continua nele; os outros vão para o painel. */
export function seguirParaConta() {
  if (window.location.pathname === "/planos") window.location.reload();
  else window.location.assign("/painel");
}

export const CAMPO = "w-full rounded-lg border border-linha bg-[#0d1117] px-4 py-3 text-white placeholder:text-apagado";
export const BOTAO = "w-full cursor-pointer rounded-lg bg-ouro py-3 text-lg font-bold text-[#0d1117] transition-colors hover:bg-ouro-forte disabled:cursor-wait disabled:opacity-60";

export function CampoSenha({ id, valor, mudar, mostrar, alternar, ref, ...resto }: {
  id: string; valor: string; mudar: (v: string) => void; mostrar: boolean; alternar: () => void; ref?: React.Ref<HTMLInputElement>;
  autoComplete: string; placeholder: string;
}) {
  return (
    <div className="relative">
      <input ref={ref} id={id} name="senha" type={mostrar ? "text" : "password"} required value={valor} onChange={(e) => mudar(e.target.value)} className={`${CAMPO} pr-20`} {...resto} />
      <button type="button" onClick={alternar} className="absolute inset-y-0 right-0 cursor-pointer px-4 text-sm text-apagado hover:text-ouro-forte">{mostrar ? "Ocultar" : "Mostrar"}</button>
    </div>
  );
}

/** Põe o balão embaixo do botão marcado com data-ancora, com a pontinha no meio dele, sem sair da tela. */
function ancorar(balao: HTMLDialogElement, nome: Nome) {
  const botao = document.querySelector<HTMLElement>(`[data-ancora="${nome}"]`);
  const tela = document.documentElement.clientWidth;
  const largura = balao.offsetWidth;
  let topo = 72, meio = tela - 40; // sem o botão (já entrou na conta): canto de cima, à direita
  if (botao) {
    const r = botao.getBoundingClientRect();
    meio = r.left + r.width / 2;
    // pela posição no layout, não na tela: na abertura do site a barra ainda está descendo
    topo = botao.offsetHeight + 12;
    for (let e: HTMLElement | null = botao; e && e.tagName !== "BODY"; e = e.offsetParent as HTMLElement | null) topo += e.offsetTop;
  }
  const esquerda = Math.max(12, Math.min(meio - largura * 0.6, tela - largura - 12));
  balao.style.setProperty("--topo", `${topo}px`);
  balao.style.setProperty("--esquerda", `${esquerda}px`);
  balao.style.setProperty("--seta", `${meio - esquerda}px`);
}

/**
 * A moldura das janelas da conta (ficam no layout). Abre pelo evento acima ou pelo endereço
 * `/?entrar` e `/?cadastro`, para onde vão os endereços antigos /login e /cadastro (next.config.ts) — o app e o PC
 * ainda abrem /cadastro. Com `balao`, em vez do centro ela sai de baixo do botão, como um balão de comentário. Fecha no X, no Esc, ao clicar fora, ao mudar de página ou quando a outra abre.
 */
export default function Janela({ nome, titulo, balao = false, semEscudo = false, larga = false, aoAbrir, aoFechar, children }: {
  nome: Nome; titulo: string; balao?: boolean; semEscudo?: boolean; larga?: boolean; aoAbrir: (email: string, aviso: string) => void; aoFechar?: () => void; children: React.ReactNode;
}) {
  const janela = useRef<HTMLDialogElement>(null);
  const saindo = useRef<number>(undefined);
  const caminho = usePathname();
  const caminhoAntes = useRef(caminho);

  // Sai animada (globals.css, [data-saindo]) e só então fecha de verdade.
  function fechar() {
    const j = janela.current;
    if (!j?.open || j.dataset.saindo) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { j.close(); return; }
    j.dataset.saindo = "sim";
    saindo.current = window.setTimeout(() => j.close(), SAIDA_MS);
  }
  function cancelarSaida() {
    window.clearTimeout(saindo.current);
    delete janela.current?.dataset.saindo;
  }

  const atender = useEffectEvent((pedido: Pedido) => {
    if (pedido.nome === null) { fechar(); return; }
    if (pedido.nome !== nome) { janela.current?.close(); return; }
    cancelarSaida();
    if (!janela.current?.open) janela.current?.showModal();
    if (balao && janela.current) ancorar(janela.current, nome);
    aoAbrir(pedido.email, pedido.aviso ?? "");
  });

  useEffect(() => {
    const ouvir = (e: Event) => atender((e as CustomEvent<Pedido>).detail);
    window.addEventListener(EVENTO, ouvir);
    return () => window.removeEventListener(EVENTO, ouvir);
  }, []);

  useEffect(() => {
    if (!balao) return;
    const ajustar = () => { if (janela.current?.open) ancorar(janela.current, nome); };
    window.addEventListener("resize", ajustar);
    return () => window.removeEventListener("resize", ajustar);
  }, [balao, nome]);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has(nome)) {
      window.history.replaceState(null, "", window.location.pathname);
      atender({ nome, email: "" });
    } else if (caminhoAntes.current !== caminho) {
      janela.current?.close();
    }
    caminhoAntes.current = caminho;
  }, [caminho, nome]);

  return (
    <dialog
      ref={janela}
      id={`janela-${nome}`}
      aria-labelledby={`titulo-${nome}`}
      onMouseDown={(e) => { if (e.target === e.currentTarget) fechar(); }}
      onCancel={(e) => { e.preventDefault(); fechar(); }}
      onClose={() => { cancelarSaida(); aoFechar?.(); }}
      className={`rounded-2xl border border-ouro/70 bg-carta p-0 text-white shadow-2xl ${
        balao ? "balao w-[min(92vw,20rem)] backdrop:bg-black/35" : `janela-surge m-auto ${larga ? "w-[min(92vw,34rem)]" : "w-[min(92vw,25rem)]"} backdrop:bg-black/75`
      }`}
    >
      <div className={`relative ${balao ? "max-h-[calc(100dvh-var(--topo)-0.75rem)] overflow-y-auto p-5" : "p-6"}`}>
        <button type="button" aria-label="Fechar" onClick={fechar} className="absolute right-2.5 top-2.5 grid h-9 w-9 cursor-pointer place-items-center rounded-lg text-apagado hover:bg-white/10 hover:text-white">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
        {!balao && !semEscudo && <Image src="/escudo.webp" alt="" width={222} height={256} className="mx-auto h-16 w-auto" />}
        <h2 id={`titulo-${nome}`} className={balao || semEscudo ? "pr-8 text-lg font-semibold" : "mt-3 text-center text-xl font-bold"}>{titulo}</h2>
        {children}
      </div>
    </dialog>
  );
}
