"use client";

import { useEffect, useRef, useState } from "react";
import Janela, { BOTAO, BotaoJanela, CAMPO, CampoSenha, seguirParaConta } from "./Janela";

// Cadastro em 2 etapas (ISSUE-MF-133).
//
// Etapa 1  formulário de sempre.
// Etapa 2  confirmação do e-mail. A pessoa pode DIGITAR o código ou CLICAR no link do
//          e-mail — inclusive em outro aparelho. Por isso a etapa 2 fica perguntando ao
//          servidor "já confirmou?": se ele clicar no link no celular, esta tela no
//          computador percebe e segue sozinha. (Padrão do Steam/Epic, pedido dele.)
//
// Fechar a janela na etapa 2 não perde nada: "Criar conta" volta para o código, e o link do e-mail continua valendo.
//
// Não existe "pular". Conta não confirmada é apagada em 5 dias, então um botão de pular
// seria um convite pra perder a conta — pior do que o atrito que ele evitaria.

/** De quanto em quanto tempo a etapa 2 pergunta se já confirmou. */
const INTERVALO_MS = 5000;
/** Depois disso, para de perguntar. Aba esquecida aberta não fica batendo no servidor pra sempre. */
const LIMITE_ESPERA_MS = 10 * 60 * 1000;

export default function JanelaCadastro() {
  const campoNome = useRef<HTMLInputElement>(null);
  const campoSenha = useRef<HTMLInputElement>(null);
  const campoCodigo = useRef<HTMLInputElement>(null);
  const [etapa, setEtapa] = useState<1 | 2>(1);

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [showSenha, setShowSenha] = useState(false);
  const [senhaValida, setSenhaValida] = useState({ maiuscula: false, minuscula: false, especial: false, tamanho: false });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [emailStatus, setEmailStatus] = useState<"idle" | "checking" | "exists" | "available">("idle");

  // --- etapa 2 ---
  const [pendencia, setPendencia] = useState("");
  const [emailEnviado, setEmailEnviado] = useState(true);
  const [codigo, setCodigo] = useState("");
  const [confirmando, setConfirmando] = useState(false);
  const [erroCodigo, setErroCodigo] = useState("");
  const [confirmado, setConfirmado] = useState(false);
  const [reenviando, setReenviando] = useState(false);
  const [avisoReenvio, setAvisoReenvio] = useState("");
  const inicioEspera = useRef<number>(0);

  function validarSenha(s: string) {
    setSenha(s);
    setSenhaValida({
      tamanho: s.length >= 8,
      maiuscula: /[A-Z]/.test(s),
      minuscula: /[a-z]/.test(s),
      especial: /[!@#$%&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(s),
    });
  }

  const senhaOk = senhaValida.tamanho && senhaValida.maiuscula && senhaValida.minuscula && senhaValida.especial;

  async function checkEmail(emailValue: string) {
    if (!emailValue || !emailValue.includes("@")) { setEmailStatus("idle"); return; }
    setEmailStatus("checking");
    try {
      const res = await fetch("/api/check-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailValue }),
      });
      const data = await res.json();
      if (data.erro) { setEmailStatus("idle"); return; } // sem resposta do banco: não diz que está livre
      setEmailStatus(data.exists && data.temSenha ? "exists" : "available");
    } catch { setEmailStatus("idle"); }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!nome.trim()) { setError("Digite seu nome"); return; }
    if (!email.includes("@")) { setError("Digite um e-mail válido"); return; }
    if (emailStatus === "exists") { setError("E-mail já cadastrado. Faça login."); return; }
    if (!senhaOk) { setError("Senha não atende os requisitos"); return; }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, senha }),
      });

      const data = await res.json();
      if (data.error) { setError(data.error); setLoading(false); return; }

      // Login automático continua acontecendo: a conta EXISTE e funciona. O que a
      // confirmação trava é só o trial (/api/ativar-trial), não o acesso.
      const loginRes = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, senha }),
      });
      const loginData = await loginRes.json();
      if (loginData.cliente) {
        sessionStorage.setItem("macroforge_session", JSON.stringify(loginData));
      }

      // Sem pendência = não há o que confirmar (conta que já veio de um pagamento, por
      // exemplo). Segue direto, como era antes.
      if (!data.pendencia) {
        seguirParaConta();
        return;
      }

      setPendencia(data.pendencia);
      setEmailEnviado(data.emailEnviado !== false);
      inicioEspera.current = Date.now();
      setEtapa(2);
      setLoading(false);
    } catch {
      setError("Erro ao conectar. Tente novamente.");
      setLoading(false);
    }
  }

  // Pergunta ao servidor se já confirmou. É o que faz a etapa 2 fechar sozinha quando o
  // link é aberto em OUTRO aparelho — esta aba não tem como saber por conta própria.
  useEffect(() => {
    if (etapa !== 2 || !pendencia || confirmado) return;

    const t = setInterval(async () => {
      if (Date.now() - inicioEspera.current > LIMITE_ESPERA_MS) {
        clearInterval(t);
        return;
      }
      try {
        const res = await fetch(`/api/confirmar-email?pendencia=${encodeURIComponent(pendencia)}`);
        const data = await res.json();
        if (data.confirmado) {
          setConfirmado(true);
          clearInterval(t);
          setTimeout(seguirParaConta, 1200);
        }
      } catch { /* rede oscilou; a próxima rodada tenta de novo */ }
    }, INTERVALO_MS);

    return () => clearInterval(t);
  }, [etapa, pendencia, confirmado]);

  useEffect(() => { if (etapa === 2) campoCodigo.current?.focus(); }, [etapa]);

  async function handleConfirmar(e: React.FormEvent) {
    e.preventDefault();
    const limpo = codigo.replace(/[^A-Za-z0-9]/g, "").toUpperCase();
    if (limpo.length !== 8) { setErroCodigo("O código tem 8 caracteres"); return; }

    setConfirmando(true);
    setErroCodigo("");
    try {
      const res = await fetch("/api/confirmar-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ codigo: limpo }),
      });
      const data = await res.json();
      if (data.ok) {
        setConfirmado(true);
        setTimeout(seguirParaConta, 1200);
        return;
      }
      setErroCodigo(data.error || "Código inválido");
    } catch {
      setErroCodigo("Erro ao conectar. Tente novamente.");
    }
    setConfirmando(false);
  }

  async function handleReenviar() {
    setReenviando(true);
    setAvisoReenvio("");
    try {
      const res = await fetch("/api/reenviar-confirmacao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (data.pendencia) setPendencia(data.pendencia);
      setAvisoReenvio(
        data.error ? data.error :
        data.emailEnviado === false ? "Não conseguimos enviar agora. Tente de novo em instantes." :
        "E-mail reenviado."
      );
      if (!data.error) { setEmailEnviado(true); inicioEspera.current = Date.now(); }
    } catch {
      setAvisoReenvio("Erro ao conectar.");
    }
    setReenviando(false);
  }

  const emailPronto = email.includes("@") && emailStatus !== "exists";

  return (
    <Janela
      nome="cadastro"
      titulo={etapa === 1 ? "Crie sua conta grátis" : "Confirme seu e-mail"}
      aoAbrir={(recebido) => {
        if (etapa === 2) { campoCodigo.current?.focus(); return; }
        setError("");
        if (recebido) { setEmail(recebido); checkEmail(recebido); }
        (nome ? campoSenha : campoNome).current?.focus();
      }}
      aoFechar={() => { if (!loading) validarSenha(""); setShowSenha(false); }}
    >
      {etapa === 1 ? (
        <>
          <p className="mt-1 text-center text-sm text-ouro-forte">3 dias grátis com tudo liberado.</p>
          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            <div>
              <label htmlFor="cadastro-nome" className="mb-1 block text-sm text-apagado">Nome</label>
              <input
                ref={campoNome} id="cadastro-nome" name="name" type="text" autoComplete="name" placeholder="Seu nome"
                value={nome} onChange={(e) => setNome(e.target.value)} className={CAMPO}
                onKeyDown={(e) => {
                  // com o e-mail já preenchido, o TAB (ou o Enter) vai direto para a senha
                  const avanca = (e.key === "Tab" && !e.shiftKey) || (e.key === "Enter" && !senha);
                  if (avanca && emailPronto) { e.preventDefault(); campoSenha.current?.focus(); }
                }}
              />
            </div>
            <div>
              <label htmlFor="cadastro-email" className="mb-1 block text-sm text-apagado">E-mail</label>
              <input
                id="cadastro-email" name="email" type="email" autoComplete="email" placeholder="seu@email.com" value={email}
                onChange={(e) => { setEmail(e.target.value); setEmailStatus("idle"); }}
                onBlur={() => checkEmail(email)}
                className={CAMPO}
              />
              {emailStatus === "exists" && (
                <p className="mt-1 text-sm text-red-400">E-mail já cadastrado. <BotaoJanela nome="entrar" email={email}>Entrar</BotaoJanela></p>
              )}
              {emailStatus === "available" && <p className="mt-1 text-sm text-green-400">E-mail disponível</p>}
            </div>
            <div>
              <label htmlFor="cadastro-senha" className="mb-1 block text-sm text-apagado">Senha</label>
              <CampoSenha ref={campoSenha} id="cadastro-senha" autoComplete="new-password" placeholder="Crie sua senha" valor={senha} mudar={validarSenha} mostrar={showSenha} alternar={() => setShowSenha(!showSenha)} />
              <ul className="mt-2 grid grid-cols-2 gap-1 text-xs">
                {([["tamanho", "8 ou mais caracteres"], ["maiuscula", "Letra maiúscula"], ["minuscula", "Letra minúscula"], ["especial", "Símbolo, como ! ou @"]] as const).map(([k, t]) => (
                  <li key={k} className={senhaValida[k] ? "text-green-400" : "text-apagado"}>{senhaValida[k] ? "\u2713" : "\u2022"} {t}</li>
                ))}
              </ul>
            </div>
            {error && <p role="alert" className="text-center text-sm text-red-400">{error}</p>}
            <button type="submit" disabled={loading} className={BOTAO}>{loading ? "Criando conta..." : "Criar conta"}</button>
          </form>
          <p className="mt-5 text-center text-sm text-apagado">
            Já tem uma conta? <BotaoJanela nome="entrar" email={email}>Entrar</BotaoJanela>
          </p>
        </>
      ) : confirmado ? (
        <div role="status" className="py-6 text-center">
          <p className="mb-1 text-lg font-bold text-green-400">E-mail confirmado!</p>
          <p className="text-sm text-apagado">Abrindo a sua conta...</p>
        </div>
      ) : (
        <form onSubmit={handleConfirmar} className="mt-4 space-y-4">
          <p className="text-center text-sm text-apagado">
            Enviamos um e-mail para <span className="break-all text-white">{email}</span>. Clique no botão da mensagem ou
            digite o código abaixo.
          </p>
          {!emailEnviado && (
            <p className="rounded-lg border border-ouro/40 bg-ouro/10 p-2 text-center text-sm text-ouro-forte">
              Não conseguimos enviar o e-mail agora. Use o botão de reenviar.
            </p>
          )}
          <div>
            <label htmlFor="cadastro-codigo" className="mb-1 block text-sm text-apagado">Código de 8 caracteres</label>
            <input
              ref={campoCodigo} id="cadastro-codigo" type="text" autoComplete="one-time-code" autoCapitalize="characters" placeholder="XXXXXXXX" maxLength={12} value={codigo}
              onChange={(e) => { setCodigo(e.target.value.toUpperCase()); setErroCodigo(""); }}
              className={`${CAMPO} text-center font-mono text-xl tracking-[0.3em]`}
            />
          </div>
          {erroCodigo && <p role="alert" className="text-center text-sm text-red-400">{erroCodigo}</p>}
          <button type="submit" disabled={confirmando} className={BOTAO}>{confirmando ? "Confirmando..." : "Confirmar"}</button>
          <div className="text-center text-sm">
            <button type="button" onClick={handleReenviar} disabled={reenviando} className="cursor-pointer text-ouro-forte hover:underline disabled:opacity-60">
              {reenviando ? "Reenviando..." : "Não recebi o e-mail. Reenviar"}
            </button>
            {avisoReenvio && <p role="status" className="mt-2 text-apagado">{avisoReenvio}</p>}
          </div>
          {/* Aviso honesto, e não ameaça: sem ele, quem fechar não faz ideia de que a conta tem prazo.
              Ver mf_faxina_nao_confirmados (240 h). */}
          <p className="border-t border-linha pt-3 text-center text-xs text-apagado">
            Contas não confirmadas em 10 dias são removidas. O teste grátis só libera depois da confirmação.
          </p>
        </form>
      )}
    </Janela>
  );
}
