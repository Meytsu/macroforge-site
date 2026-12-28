"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { faltaConfirmar, PEDIR_CONFIRMACAO } from "@/app/lib/sessao";
import Janela, { BOTAO, BotaoJanela, CAMPO, CampoSenha, seguirParaConta } from "./Janela";

export default function JanelaEntrar() {
  const campoEmail = useRef<HTMLInputElement>(null);
  const campoSenha = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrar, setMostrar] = useState(false);
  const [entrando, setEntrando] = useState(false);
  const [erro, setErro] = useState("");
  const [aviso, setAviso] = useState("");

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setEntrando(true);
    setErro("");
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), senha }),
      });
      const data = await res.json();
      if (data.error || !res.ok) {
        setErro(data.error || "Não foi possível entrar. Tente novamente.");
        setEntrando(false);
        return;
      }
      sessionStorage.setItem("macroforge_session", JSON.stringify(data));
      if (faltaConfirmar(data)) sessionStorage.setItem(PEDIR_CONFIRMACAO, "1");
      seguirParaConta();
    } catch {
      setErro("Erro ao conectar. Tente novamente.");
      setEntrando(false);
    }
  }

  return (
    <Janela
      nome="entrar"
      titulo="Entrar na sua conta"
      balao
      aoAbrir={(recebido, porque) => {
        setErro("");
        setAviso(porque);
        if (recebido) setEmail(recebido);
        (recebido ? campoSenha : campoEmail).current?.focus();
      }}
      aoFechar={() => { setSenha(""); setMostrar(false); }}
    >
      {aviso && <p className="mt-2 rounded-lg border border-ouro/40 bg-ouro/10 px-3 py-2 text-sm text-ouro-forte">{aviso}</p>}
      <form onSubmit={entrar} className="mt-4 space-y-3">
        <div>
          <label htmlFor="entrar-email" className="mb-1 block text-sm text-apagado">E-mail</label>
          <input ref={campoEmail} id="entrar-email" name="email" type="email" required autoComplete="username" placeholder="seu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className={CAMPO} />
        </div>
        <div>
          <label htmlFor="entrar-senha" className="mb-1 block text-sm text-apagado">Senha</label>
          <CampoSenha ref={campoSenha} id="entrar-senha" autoComplete="current-password" placeholder="Sua senha" valor={senha} mudar={setSenha} mostrar={mostrar} alternar={() => setMostrar(!mostrar)} />
          <p className="mt-2 text-right text-sm"><Link href="/recuperar" className="text-ouro-forte hover:underline">Esqueceu a senha?</Link></p>
        </div>
        {erro && <p role="alert" className="text-center text-sm text-red-400">{erro}</p>}
        <button type="submit" disabled={entrando} className={BOTAO}>{entrando ? "Entrando..." : "Entrar"}</button>
      </form>
      <p className="mt-4 text-center text-sm text-apagado">
        Ainda não tem uma conta? <BotaoJanela nome="cadastro">Criar conta</BotaoJanela>
      </p>
    </Janela>
  );
}
