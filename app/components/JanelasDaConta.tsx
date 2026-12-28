"use client";

import { useEffect, useRef, useState } from "react";
import { estaNaFila, formatarData, nomeDoPlano, separarPlanos, textoAparelhos, textoOrigem, vigente, type Licenca } from "@/app/lib/licencas";
import { gravarSessao, lerSessao, PEDIR_CONFIRMACAO, useSessao } from "@/app/lib/sessao";
import ConfirmarCodigo from "./ConfirmarCodigo";
import Janela, { BOTAO, CAMPO, CampoSenha, abrirJanela, fecharJanelas } from "./Janela";

// As janelas de quem já entrou: dados, senha e todos os planos. Ficam no layout: o menu do nome abre em qualquer página.

type Aviso = { texto: string; ok: boolean } | null;
const SEM_REDE = { texto: "Erro ao conectar. Tente novamente.", ok: false };

const Mensagem = ({ aviso }: { aviso: Aviso }) =>
  aviso && <p role={aviso.ok ? "status" : "alert"} className={`text-center text-sm ${aviso.ok ? "text-green-400" : "text-red-400"}`}>{aviso.texto}</p>;

/** Fecha a janela pouco depois do "deu certo"; se a pessoa fechar antes, cancela. */
function useFecharDepois() {
  const espera = useRef<number>(undefined);
  return {
    fecharDepois: () => { espera.current = window.setTimeout(fecharJanelas, 1200); },
    cancelar: () => window.clearTimeout(espera.current),
  };
}

const VAZIO = { nome: "", whatsapp: "", cidade: "", estado: "", pais: "" };
const CAMPOS: [keyof typeof VAZIO, string, React.ComponentProps<"input">, string][] = [
  ["nome", "Nome", { autoComplete: "name", required: true }, "col-span-2"],
  ["whatsapp", "WhatsApp", { autoComplete: "tel", type: "tel" }, "col-span-2"],
  ["cidade", "Cidade", { autoComplete: "address-level2" }, "col-span-2"],
  ["estado", "Estado", { autoComplete: "address-level1" }, ""],
  ["pais", "País", { autoComplete: "country-name" }, ""],
];

function JanelaDados() {
  const primeiro = useRef<HTMLInputElement>(null);
  const [dados, setDados] = useState(VAZIO);
  const [salvando, setSalvando] = useState(false);
  const [aviso, setAviso] = useState<Aviso>(null);
  const { fecharDepois, cancelar } = useFecharDepois();

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    if (!dados.nome.trim()) { setAviso({ texto: "Digite seu nome", ok: false }); return; }
    setSalvando(true);
    setAviso(null);
    try {
      const sessao = lerSessao();
      const res = await fetch("/api/atualizar-dados", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(sessao?.token ? { Authorization: `Bearer ${sessao.token}` } : {}) },
        body: JSON.stringify(dados),
      });
      const data = await res.json();
      if (data.ok && sessao) {
        gravarSessao({ cliente: { ...sessao.cliente, ...dados } });
        setAviso({ texto: "Dados atualizados!", ok: true });
        fecharDepois();
      } else {
        setAviso({ texto: data.error || "Erro ao atualizar", ok: false });
      }
    } catch {
      setAviso(SEM_REDE);
    }
    setSalvando(false);
  }

  return (
    <Janela
      nome="dados"
      titulo="Alterar dados"
      semEscudo
      aoAbrir={() => {
        const c = lerSessao()?.cliente;
        setAviso(null);
        setDados({ nome: c?.nome ?? "", whatsapp: c?.whatsapp ?? "", cidade: c?.cidade ?? "", estado: c?.estado ?? "", pais: c?.pais ?? "" });
        primeiro.current?.focus();
      }}
      aoFechar={cancelar}
    >
      <p className="mt-1 text-sm text-apagado">O e-mail da conta não pode ser alterado.</p>
      <form onSubmit={salvar} noValidate className="mt-4 grid grid-cols-2 gap-3">
        {CAMPOS.map(([campo, titulo, resto, largura], i) => (
          <div key={campo} className={largura}>
            <label htmlFor={`dados-${campo}`} className="mb-1 block text-sm text-apagado">{titulo}</label>
            <input ref={i === 0 ? primeiro : undefined} id={`dados-${campo}`} name={campo} value={dados[campo]} onChange={(e) => setDados({ ...dados, [campo]: e.target.value })} className={CAMPO} {...resto} />
          </div>
        ))}
        <div className="col-span-2 mt-1 space-y-3">
          <Mensagem aviso={aviso} />
          <button type="submit" disabled={salvando} className={BOTAO}>{salvando ? "Salvando..." : "Salvar"}</button>
        </div>
      </form>
    </Janela>
  );
}

const REGRAS: [string, (s: string) => boolean][] = [
  ["8 ou mais caracteres", (s) => s.length >= 8],
  ["Letra maiúscula", (s) => /[A-Z]/.test(s)],
  ["Letra minúscula", (s) => /[a-z]/.test(s)],
  ["Símbolo, como ! ou @", (s) => /[!@#$%&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(s)],
];

function JanelaSenha() {
  const primeiro = useRef<HTMLInputElement>(null);
  const [atual, setAtual] = useState("");
  const [nova, setNova] = useState("");
  const [repetida, setRepetida] = useState("");
  const [mostrar, setMostrar] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [aviso, setAviso] = useState<Aviso>(null);
  const { fecharDepois, cancelar } = useFecharDepois();
  const alternar = () => setMostrar(!mostrar);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    const falta = !atual ? "Digite a senha atual" : !REGRAS.every(([, vale]) => vale(nova)) ? "A nova senha não atende os requisitos" : nova !== repetida ? "As duas senhas novas estão diferentes" : "";
    if (falta) { setAviso({ texto: falta, ok: false }); return; }
    setSalvando(true);
    setAviso(null);
    try {
      const res = await fetch("/api/alterar-senha", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: lerSessao()?.cliente.email, senhaAtual: atual, novaSenha: nova }),
      });
      const data = await res.json();
      if (data.ok) {
        setAviso({ texto: "Senha alterada!", ok: true });
        fecharDepois();
      } else {
        setAviso({ texto: data.error || "Erro ao alterar", ok: false });
      }
    } catch {
      setAviso(SEM_REDE);
    }
    setSalvando(false);
  }

  return (
    <Janela
      nome="senha"
      titulo="Alterar senha"
      semEscudo
      aoAbrir={() => { setAviso(null); primeiro.current?.focus(); }}
      aoFechar={() => { cancelar(); setAtual(""); setNova(""); setRepetida(""); setMostrar(false); }}
    >
      <form onSubmit={salvar} noValidate className="mt-4 space-y-3">
        <div>
          <label htmlFor="senha-atual" className="mb-1 block text-sm text-apagado">Senha atual</label>
          <CampoSenha ref={primeiro} id="senha-atual" autoComplete="current-password" placeholder="A senha que você usa hoje" valor={atual} mudar={setAtual} mostrar={mostrar} alternar={alternar} />
        </div>
        <div>
          <label htmlFor="senha-nova" className="mb-1 block text-sm text-apagado">Nova senha</label>
          <CampoSenha id="senha-nova" autoComplete="new-password" placeholder="Crie a nova senha" valor={nova} mudar={setNova} mostrar={mostrar} alternar={alternar} />
          <ul className="mt-2 grid grid-cols-2 gap-1 text-xs">
            {REGRAS.map(([texto, vale]) => <li key={texto} className={vale(nova) ? "text-green-400" : "text-apagado"}>{vale(nova) ? "\u2713" : "\u2022"} {texto}</li>)}
          </ul>
        </div>
        <div>
          <label htmlFor="senha-repetida" className="mb-1 block text-sm text-apagado">Repita a nova senha</label>
          <CampoSenha id="senha-repetida" autoComplete="new-password" placeholder="Digite de novo" valor={repetida} mudar={setRepetida} mostrar={mostrar} alternar={alternar} />
        </div>
        <Mensagem aviso={aviso} />
        <button type="submit" disabled={salvando} className={BOTAO}>{salvando ? "Alterando..." : "Alterar senha"}</button>
      </form>
    </Janela>
  );
}

/** Aparelho preso a uma licença ANTIGA (1 por licença). Os planos novos usam "Aparelhos conectados", no painel. */
function AparelhoAntigo({ licenca }: { licenca: Licenca }) {
  const guarda = `device_name_${licenca.chave}`;
  const [apelido, setApelido] = useState(() => localStorage.getItem(guarda) || "");
  const [modo, setModo] = useState<"" | "nomear" | "trocar">("");
  const [texto, setTexto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState<Aviso>(null);
  const abrir = (m: typeof modo) => { setModo(m); setTexto(m === "nomear" ? apelido : ""); setAviso(null); };

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (modo === "nomear") {
      localStorage.setItem(guarda, texto.trim());
      setApelido(texto.trim());
      setModo("");
      return;
    }
    if (!texto) { setAviso({ texto: "Digite sua senha para confirmar", ok: false }); return; }
    setEnviando(true);
    setAviso(null);
    try {
      const sessao = lerSessao();
      const res = await fetch("/api/reset-device", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: sessao?.cliente.email, senha: texto, chave: licenca.chave }),
      });
      const data = await res.json();
      // O servidor já confirmou: aqui só se grava a mudança na sessão. 🔴 Nunca refazer o login para "atualizar" — em
      // 2026-08-09 isso contava como tentativa de invasão e bloqueava a conta no quinto reset.
      if (data.ok && sessao) {
        gravarSessao({ licencas: sessao.licencas.map((l) => (l.chave === licenca.chave ? { ...l, device_id: null } : l)) });
        return;
      }
      setAviso({ texto: data.error || "Erro ao liberar o aparelho", ok: false });
    } catch {
      setAviso(SEM_REDE);
    }
    setEnviando(false);
  }

  return (
    <div className="mt-2.5 border-t border-linha pt-2.5 text-sm">
      {modo ? (
        <form onSubmit={enviar} className="flex flex-wrap items-center gap-2">
          <input
            autoFocus aria-label={modo === "nomear" ? "Nome do aparelho" : "Sua senha para confirmar"} type={modo === "nomear" ? "text" : "password"}
            autoComplete={modo === "nomear" ? "off" : "current-password"} placeholder={modo === "nomear" ? "Ex.: meu celular" : "Sua senha para confirmar"}
            value={texto} onChange={(e) => setTexto(e.target.value)} className="min-w-0 flex-1 basis-40 rounded-lg border border-linha bg-[#0d1117] px-3 py-1.5 text-white placeholder:text-apagado"
          />
          <button type="submit" disabled={enviando} className="cursor-pointer rounded-lg bg-ouro px-3 py-1.5 font-bold text-[#0d1117] hover:bg-ouro-forte disabled:opacity-60">{enviando ? "..." : modo === "nomear" ? "Salvar" : "Liberar"}</button>
          <button type="button" onClick={() => abrir("")} className="cursor-pointer px-1 text-apagado hover:text-white">Cancelar</button>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <span className="min-w-0 truncate text-apagado">
            Aparelho: <span className="text-white">{apelido || licenca.device_id}</span>{" "}
            <button type="button" onClick={() => abrir("nomear")} className="cursor-pointer pl-1 hover:text-ouro-forte">{apelido ? "editar" : "nomear"}</button>
          </span>
          <button type="button" onClick={() => abrir("trocar")} className="cursor-pointer text-ouro-forte hover:underline">Trocar dispositivo</button>
        </div>
      )}
      <Mensagem aviso={aviso} />
    </div>
  );
}

const FIM: Record<string, [string, string]> = {
  suspensa: ["Suspenso", "border-yellow-500/40 text-yellow-400"],
  cancelada: ["Cancelado", "border-linha text-apagado"],
};

function situacao(l: Licenca, emUso?: Licenca): [string, string] {
  if (l === emUso) return ["Em uso", "border-ouro bg-ouro/15 text-ouro-forte"];
  if (estaNaFila(l)) return [`Começa em ${formatarData(l.data_inicio!)}`, "border-sky-500/40 text-sky-300"];
  if (vigente(l)) return [`Coberto pelo ${emUso ? nomeDoPlano(emUso) : "plano atual"}`, "border-green-500/40 text-green-400"];
  return FIM[l.status] ?? ["Expirado", "border-linha text-apagado"];
}

function JanelaMeusPlanos() {
  const sessao = useSessao();
  const { emUso, cobertos, naFila, encerrados } = separarPlanos(sessao?.licencas ?? []);
  const todos = [...(emUso ? [emUso] : []), ...naFila, ...cobertos, ...encerrados];
  return (
    <Janela nome="meus-planos" titulo="Todos os planos" semEscudo larga aoAbrir={() => {}}>
      <p className="mt-1 text-sm text-apagado">Os planos não se somam: vale o que libera mais aparelhos.</p>
      <ul className="mt-4 space-y-2.5">
        {todos.map((l) => {
          const [texto, cor] = situacao(l, emUso);
          return (
            <li key={l.chave} className={`rounded-lg border bg-[#0d1117]/60 px-3.5 py-3 ${l === emUso ? "border-ouro/60" : "border-linha"}`}>
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                <span className="flex items-baseline gap-2.5">
                  <b className={vigente(l) ? "text-ouro-forte" : ""}>{nomeDoPlano(l)}</b>
                  <span className="text-xs text-apagado">{textoOrigem(l)}</span>
                </span>
                <span className={`whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs ${cor}`}>{texto}</span>
              </div>
              <p className="mt-1 text-sm text-[#c9ced6]">{textoAparelhos(l)}</p>
              <p className="text-sm text-apagado">{l.data_inicio ? `De ${formatarData(l.data_inicio)} até` : "Até"} {formatarData(l.data_expiracao)}</p>
              {vigente(l) && l.origem === "play_billing" && (
                <p className="mt-1 text-sm text-apagado">{l.auto_renews ? "Renova sozinha. Para cancelar, use Assinaturas na Play Store." : "Não vai renovar."}</p>
              )}
              {l.device_id && vigente(l) && <AparelhoAntigo licenca={l} />}
            </li>
          );
        })}
      </ul>
    </Janela>
  );
}

/** Quem criou a conta e fechou a janela do código volta a ele por aqui (botão do topo e menu do nome). Também abre sozinha a cada entrada na conta. */
const DIAS_PARA_CONFIRMAR = 10; // a faxina apaga depois disso: HORAS em api/faxina/route.ts
function JanelaConfirmar() {
  const sessao = useSessao();
  const [aberta, setAberta] = useState(false);
  const cadastro = sessao?.cliente.data_cadastro;
  // quem já teve licença não é apagado pela faxina: sem prazo
  const prazo = cadastro && !sessao.licencas.length ? formatarData(new Date(new Date(cadastro).getTime() + DIAS_PARA_CONFIRMAR * 86_400_000).toISOString()) : "";

  useEffect(() => {
    if (!sessionStorage.getItem(PEDIR_CONFIRMACAO)) return;
    const t = setTimeout(() => { sessionStorage.removeItem(PEDIR_CONFIRMACAO); abrirJanela("confirmar"); }, 300);
    return () => clearTimeout(t);
  }, []);

  async function jaConfirmou() {
    const res = await fetch("/api/painel", { headers: { Authorization: `Bearer ${lerSessao()?.token}` } });
    return res.ok && (await res.json()).cliente?.email_confirmado === true;
  }

  return (
    <Janela nome="confirmar" titulo="Confirme seu e-mail" aoAbrir={() => setAberta(true)} aoFechar={() => setAberta(false)}>
      {aberta && sessao && (
        <ConfirmarCodigo
          id="conta-codigo" email={sessao.cliente.email} jaConfirmou={jaConfirmou} aoConfirmar={fecharJanelas}
        >
          <p className="border-t border-linha pt-3 text-center text-xs text-apagado">
            O teste grátis só libera depois da confirmação.{prazo && <> Sem ela, a conta é removida depois de <b className="font-semibold text-white">{prazo}</b>.</>}
          </p>
        </ConfirmarCodigo>
      )}
    </Janela>
  );
}

export default function JanelasDaConta() {
  return <><JanelaDados /><JanelaSenha /><JanelaMeusPlanos /><JanelaConfirmar /></>;
}
