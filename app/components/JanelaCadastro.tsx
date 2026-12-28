"use client";

import { useRef, useState } from "react";
import { gravarSessao } from "@/app/lib/sessao";
import ConfirmarCodigo from "./ConfirmarCodigo";
import Janela, { BOTAO, BotaoJanela, CAMPO, CampoSenha, seguirParaConta } from "./Janela";

// Cadastro em 2 etapas (ISSUE-MF-133).
//
// Etapa 1  formulário de sempre.
// Etapa 2  confirmação do e-mail. A pessoa pode DIGITAR o código ou CLICAR no link do
//          e-mail — inclusive em outro aparelho. Por isso a etapa 2 fica perguntando ao
//          servidor "já confirmou?": se ele clicar no link no celular, esta tela no
//          computador percebe e segue sozinha. (Padrão do Steam/Epic, pedido dele.)
//
// Fechar a janela na etapa 2 não perde nada: o botão "Confirme seu e-mail" surge no topo e abre o código de novo.
//
// Não existe "pular". Conta não confirmada é apagada em 10 dias, então um botão de pular
// seria um convite pra perder a conta — pior do que o atrito que ele evitaria.

export default function JanelaCadastro() {
  const campoNome = useRef<HTMLInputElement>(null);
  const campoSenha = useRef<HTMLInputElement>(null);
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
        gravarSessao(loginData); // avisa o menu do topo: fechar a janela agora já mostra a conta aberta
      }

      // Sem pendência = não há o que confirmar (conta que já veio de um pagamento, por
      // exemplo). Segue direto, como era antes.
      if (!data.pendencia) {
        seguirParaConta();
        return;
      }

      setPendencia(data.pendencia);
      setEmailEnviado(data.emailEnviado !== false);
      setEtapa(2);
      setLoading(false);
    } catch {
      setError("Erro ao conectar. Tente novamente.");
      setLoading(false);
    }
  }

  // É o que faz a etapa 2 fechar sozinha quando o link é aberto em OUTRO aparelho.
  async function jaConfirmou() {
    const res = await fetch(`/api/confirmar-email?pendencia=${encodeURIComponent(pendencia)}`);
    return (await res.json()).confirmado === true;
  }

  const emailPronto = email.includes("@") && emailStatus !== "exists";

  return (
    <Janela
      nome="cadastro"
      titulo={etapa === 1 ? "Crie sua conta grátis" : "Confirme seu e-mail"}
      aoAbrir={(recebido) => {
        setError("");
        if (recebido) { setEmail(recebido); checkEmail(recebido); }
        (nome ? campoSenha : campoNome).current?.focus();
      }}
      aoFechar={() => { if (!loading) validarSenha(""); setShowSenha(false); setEtapa(1); }}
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
      ) : (
        <ConfirmarCodigo id="cadastro-codigo" email={email} enviado={emailEnviado} jaConfirmou={jaConfirmou} aoReenviar={setPendencia} aoConfirmar={seguirParaConta}>
          {/* Aviso honesto, e não ameaça: sem ele, quem fechar não faz ideia de que a conta tem prazo.
              Ver mf_faxina_nao_confirmados (240 h). */}
          <p className="border-t border-linha pt-3 text-center text-xs text-apagado">
            Contas não confirmadas em 10 dias são removidas. O teste grátis só libera depois da confirmação.
          </p>
        </ConfirmarCodigo>
      )}
    </Janela>
  );
}
