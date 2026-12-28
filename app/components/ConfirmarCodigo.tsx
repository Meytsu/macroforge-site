"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { gravarSessao, lerSessao } from "@/app/lib/sessao";
import { BOTAO, CAMPO } from "./Janela";

/** De quanto em quanto tempo pergunta se já confirmou. */
const INTERVALO_MS = 5000;
/** Depois disso, para de perguntar. Aba esquecida aberta não fica batendo no servidor pra sempre. */
const LIMITE_ESPERA_MS = 10 * 60 * 1000;

/**
 * O código do e-mail: digitar, reenviar e perceber sozinho quando o link é aberto em OUTRO aparelho (esta aba não tem
 * como saber por conta própria). Usado no fim do cadastro e na janela "Confirme seu e-mail" de quem já entrou.
 * `jaConfirmou` pergunta ao servidor; `aoReenviar` recebe a pendência nova.
 */
export default function ConfirmarCodigo({ id, email, enviado = true, jaConfirmou, aoReenviar, aoConfirmar, children }: {
  id: string; email: string; enviado?: boolean; jaConfirmou: () => Promise<boolean>; aoReenviar?: (pendencia: string) => void; aoConfirmar: () => void; children?: React.ReactNode;
}) {
  const campo = useRef<HTMLInputElement>(null);
  const inicio = useRef(0);
  const [codigo, setCodigo] = useState("");
  const [confirmando, setConfirmando] = useState(false);
  const [erro, setErro] = useState("");
  const [confirmado, setConfirmado] = useState(false);
  const [reenviando, setReenviando] = useState(false);
  const [saiu, setSaiu] = useState(enviado);
  const [aviso, setAviso] = useState("");

  // Guarda na hora: mesmo que a pessoa feche a janela já, o aviso do painel e do menu some.
  function deuCerto() {
    const s = lerSessao();
    if (s?.cliente.email === email.trim().toLowerCase()) gravarSessao({ cliente: { ...s.cliente, email_confirmado: true } });
    setConfirmado(true);
  }

  const perguntar = useEffectEvent(async () => {
    if (Date.now() - inicio.current > LIMITE_ESPERA_MS) return;
    try {
      if (await jaConfirmou()) deuCerto();
    } catch { /* rede oscilou; a próxima rodada tenta de novo */ }
  });
  const terminar = useEffectEvent(aoConfirmar);

  useEffect(() => {
    if (confirmado) {
      const t = setTimeout(() => terminar(), 1200);
      return () => clearTimeout(t);
    }
    inicio.current = Date.now();
    campo.current?.focus();
    const t = setInterval(() => perguntar(), INTERVALO_MS);
    return () => clearInterval(t);
  }, [confirmado]);

  async function confirmar(e: React.FormEvent) {
    e.preventDefault();
    const limpo = codigo.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
    if (limpo.length !== 8) { setErro("O código tem 8 caracteres"); return; }
    setConfirmando(true);
    setErro("");
    try {
      const res = await fetch("/api/confirmar-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo: limpo }),
      });
      const data = await res.json();
      if (data.ok) deuCerto();
      else setErro(data.error || "Código inválido");
    } catch {
      setErro("Erro ao conectar. Tente novamente.");
    }
    setConfirmando(false);
  }

  async function reenviar() {
    setReenviando(true);
    setAviso("");
    try {
      const res = await fetch("/api/reenviar-confirmacao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.pendencia) aoReenviar?.(data.pendencia);
      setAviso(data.error || (data.emailEnviado === false ? "Não conseguimos enviar agora. Tente de novo em instantes." : "E-mail reenviado. Use o código novo: o anterior não vale mais."));
      if (!data.error) { setSaiu(data.emailEnviado !== false); inicio.current = Date.now(); }
    } catch {
      setAviso("Erro ao conectar.");
    }
    setReenviando(false);
  }

  if (confirmado) {
    return (
      <div role="status" className="py-6 text-center">
        <p className="mb-1 text-lg font-bold text-green-400">E-mail confirmado!</p>
        <p className="text-sm text-apagado">Tudo certo com a sua conta.</p>
      </div>
    );
  }

  return (
    <form onSubmit={confirmar} noValidate className="mt-4 space-y-4">
      <p className="text-center text-sm text-apagado">
        Enviamos um e-mail para <span className="break-all text-white">{email}</span>. Clique no botão da mensagem ou digite o código abaixo.
      </p>
      {!saiu && (
        <p className="rounded-lg border border-ouro/40 bg-ouro/10 p-2 text-center text-sm text-ouro-forte">Não conseguimos enviar o e-mail agora. Use o botão de reenviar.</p>
      )}
      <div>
        <label htmlFor={id} className="mb-1 block text-sm text-apagado">Código de 8 caracteres</label>
        <input
          ref={campo} id={id} type="text" autoComplete="one-time-code" autoCapitalize="characters" placeholder="XXXXXXXX" maxLength={12} value={codigo}
          onChange={(e) => { setCodigo(e.target.value.toUpperCase()); setErro(""); }}
          className={`${CAMPO} text-center font-mono text-xl tracking-[0.3em]`}
        />
      </div>
      {erro && <p role="alert" className="text-center text-sm text-red-400">{erro}</p>}
      <button type="submit" disabled={confirmando} className={BOTAO}>{confirmando ? "Confirmando..." : "Confirmar"}</button>
      <div className="text-center text-sm">
        <button type="button" onClick={reenviar} disabled={reenviando} className="cursor-pointer text-ouro-forte hover:underline disabled:opacity-60">
          {reenviando ? "Reenviando..." : "Não recebi o e-mail. Reenviar"}
        </button>
        {aviso && <p role="status" className="mt-2 text-apagado">{aviso}</p>}
      </div>
      {children}
    </form>
  );
}
