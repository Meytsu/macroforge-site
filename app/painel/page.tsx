"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { aparelhosDe, diasRestantes, formatarData, nomeDoPlano, separarPlanos, textoAparelhos, textoOrigem, type Licenca } from "@/app/lib/licencas";
import { URL_INSTALADOR_PC } from "@/app/lib/pc";
import { URL_PLAY_STORE } from "@/app/lib/precos";
import { faltaConfirmar, gravarSessao, lerSessao, useSessao, type Cliente } from "@/app/lib/sessao";
import AparelhosAcesos from "../components/AparelhosAcesos";
import { IconeAndroid, IconeWindows } from "../components/Icones";
import { abrirJanela } from "../components/Janela";
import Quadro from "../components/Quadro";
import Rodape from "../components/Rodape";
import SurgirAoRolar from "../components/SurgirAoRolar";

const DOURADO = "flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-ouro px-4 py-2.5 font-bold text-[#0d1117] transition-colors hover:bg-ouro-forte";
const CONTORNO = "flex flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-ouro/60 px-4 py-2.5 font-semibold text-ouro-forte transition-colors hover:border-ouro-forte hover:bg-ouro/15";
const ordem = (n: number) => ({ "--ordem": n }) as React.CSSProperties;

/** Minha conta. No computador cabe numa tela só; no celular os quadros ficam um embaixo do outro, o plano primeiro. */
export default function PainelPage() {
  const sessao = useSessao();
  const router = useRouter();
  const token = sessao?.token;
  const saiu = sessao === null;

  useEffect(() => { if (saiu) router.push("/?entrar"); }, [saiu, router]);

  // A sessão guardada é um retrato do momento do login e fica velha (ex.: teste ativado no app DEPOIS do login não
  // aparecia até entrar de novo). O GET /api/painel (com o crachá) devolve cliente + licenças de agora.
  useEffect(() => {
    if (!token) return;
    fetch("/api/painel", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then((novo: { cliente: Cliente; licencas: Licenca[] } | null) => {
        // só se ainda for a mesma conta: a pessoa pode ter saído enquanto a resposta vinha
        if (novo?.cliente && Array.isArray(novo.licencas) && lerSessao()?.token === token) gravarSessao(novo);
      })
      .catch(() => { /* sem rede: mantém o que tinha */ });
  }, [token]);

  if (!sessao) {
    return <main className="grid min-h-dvh place-items-center text-apagado"><p role="status">Carregando...</p></main>;
  }

  return (
    <main className="flex min-h-dvh w-full flex-col gap-6 px-5 pb-4 pt-32 text-white lg:h-dvh lg:min-h-[38rem] lg:gap-4 lg:px-[3vw] lg:pt-[5.5rem]">
      <h1 className="sr-only">Minha conta</h1>
      <div className="grid flex-1 grid-cols-1 content-start gap-6 lg:min-h-0 lg:grid-cols-2 lg:grid-rows-[minmax(0,1fr)_auto] lg:content-stretch lg:gap-4">
        <SeuPlano licencas={sessao.licencas} confirmar={faltaConfirmar(sessao)} />
        <AparelhosConectados token={token} />
        <SeusDados cliente={sessao.cliente} />
        <Quadro titulo="Baixar" className="flex flex-col justify-between gap-3" style={ordem(3)}>
          <p className="pt-1 text-sm leading-snug text-[#c9ced6] xl:[@media(min-height:900px)]:text-base">
            Entre no app e no programa com este mesmo e-mail e senha. No computador, precisa do Windows 10 ou 11 e de um{" "}
            <Link href="/pc" className="text-ouro-forte hover:underline">emulador compatível</Link>.
          </p>
          <div className="flex flex-wrap gap-3">
            <a href={URL_PLAY_STORE} target="_blank" rel="noopener noreferrer" className={DOURADO}><IconeAndroid /> Android</a>
            <a href={URL_INSTALADOR_PC} className={CONTORNO}><IconeWindows /> Windows</a>
          </div>
        </Quadro>
      </div>
      <Rodape />
      <SurgirAoRolar />
    </main>
  );
}

function SeuPlano({ licencas, confirmar }: { licencas: Licenca[]; confirmar: boolean }) {
  const { emUso, cobertos, naFila } = separarPlanos(licencas);
  const dias = emUso ? diasRestantes(emUso) : 0;
  const origem = emUso && textoOrigem(emUso);
  // Assinatura que o Google continua cobrando mesmo sem ser o plano em uso: a pessoa precisa saber.
  const cobrando = cobertos.find((l) => l.origem === "play_billing" && l.auto_renews);
  const proximo = naFila[0];
  const temAntigo = licencas.some((l) => l.device_id && l === emUso);

  return (
    <Quadro titulo="Seu plano" destaque className="flex flex-col gap-3 sm:px-6" style={ordem(0)}>
      {emUso ? (
          <div className="flex flex-1 flex-col justify-evenly gap-3 pt-1">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
              <div>
                <p className="text-3xl font-bold leading-tight text-ouro-forte xl:[@media(min-height:900px)]:text-4xl">{nomeDoPlano(emUso)}</p>
                <p className="mt-0.5 text-[#c9ced6]">{textoAparelhos(emUso)}</p>
              </div>
              <AparelhosAcesos quantos={aparelhosDe(emUso)} />
            </div>
            <dl className="grid grid-cols-3 gap-3 border-y border-linha py-3">
              {([
                ["Restam", `${dias} ${dias === 1 ? "dia" : "dias"}`, dias > 7 ? "text-green-400" : "text-yellow-400"],
                ["Válido até", formatarData(emUso.data_expiracao), ""],
                ["Começou em", emUso.data_inicio ? formatarData(emUso.data_inicio) : "—", ""],
              ] as const).map(([titulo, valor, cor]) => (
                <div key={titulo}>
                  <dt className="text-sm text-apagado">{titulo}</dt>
                  <dd className={`text-[.9rem] font-semibold tabular-nums sm:text-lg ${cor}`}>{valor}</dd>
                </div>
              ))}
            </dl>
            <div className="space-y-1.5 text-sm leading-snug text-[#c9ced6]">
              <p>
                {origem && <b className="font-semibold text-white">{origem}. </b>}
                {emUso.origem === "play_billing" && (emUso.auto_renews ? "Renova sozinha. Para cancelar, use Assinaturas na Play Store." : "Não vai renovar.")}
                {emUso.origem === "mercado_pago" && "Não renova sozinho."}
              </p>
              {proximo && <p className="text-sky-300">Próximo plano: {nomeDoPlano(proximo)}, começa em {formatarData(proximo.data_inicio!)}.</p>}
              {cobrando && (
                <p className="rounded-lg border border-yellow-500/40 bg-yellow-500/10 px-3 py-2 text-yellow-200">
                  Você também tem uma assinatura {nomeDoPlano(cobrando)} na Google Play que renova sozinha. Se não precisa dela, cancele em Assinaturas, na Play Store.
                </p>
              )}
            </div>
          </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-1.5 py-6 text-center">
          <p className="text-lg font-semibold">{licencas.length ? "Nenhum plano valendo agora" : "Você ainda não tem um plano"}</p>
          <p className="text-[#c9ced6]">
            {proximo
              ? `O ${nomeDoPlano(proximo)} começa sozinho em ${formatarData(proximo.data_inicio!)}.`
              : licencas.length ? "Escolha um plano para voltar a usar." : confirmar ? "Confirme seu e-mail para liberar os 3 dias grátis." : "Entre no app com esta conta e ative 3 dias grátis."}
          </p>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <Link href="/planos" className={DOURADO}>{emUso || proximo ? "Renovar ou trocar" : "Ver planos"}</Link>
        {(licencas.length > 1 || temAntigo || (licencas.length > 0 && !emUso)) && (
          <button type="button" onClick={() => abrirJanela("meus-planos")} className={CONTORNO}>
            {licencas.length > 1 ? `Ver todos os planos (${licencas.length})` : temAntigo ? "Trocar dispositivo" : "Ver plano anterior"}
          </button>
        )}
      </div>
    </Quadro>
  );
}

interface Aparelho {
  device_id: string;
  apelido: string | null;
}

/**
 * Aparelhos usando a conta agora (cada um ocupa uma vaga do plano). Mesmos dados do "Meu plano" do app:
 * GET /api/aparelhos e POST /api/aparelhos/desconectar (libera a vaga na hora; o aparelho derrubado para no
 * próximo sinal, até 5 min).
 */
function AparelhosConectados({ token }: { token?: string }) {
  const [aparelhos, setAparelhos] = useState<Aparelho[] | null>(null);
  const [limite, setLimite] = useState<number | null>(null);
  const [falhou, setFalhou] = useState("");
  const [desconectando, setDesconectando] = useState<string | null>(null);
  const erro = token ? falhou : "Saia e entre de novo para ver os aparelhos.";

  useEffect(() => {
    if (!token) return;
    let cancelado = false;
    const naoDeu = () => { if (!cancelado) setFalhou("Não foi possível carregar os aparelhos agora."); };
    fetch("/api/aparelhos", { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => (res.ok ? res.json() : null))
      .then((d: { plano?: { ok?: boolean; limite?: number }; aparelhos?: Aparelho[] } | null) => {
        if (!d || !Array.isArray(d.aparelhos)) { naoDeu(); return; }
        if (cancelado) return;
        setAparelhos(d.aparelhos);
        setLimite(d.plano?.ok && typeof d.plano.limite === "number" ? d.plano.limite : null);
      })
      .catch(naoDeu);
    return () => { cancelado = true; };
  }, [token]);

  async function desconectar(id: string) {
    setDesconectando(id);
    setFalhou("");
    try {
      const res = await fetch("/api/aparelhos/desconectar", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ device_id: id }),
      });
      const data = await res.json();
      if (res.ok && data.ok) setAparelhos((lista) => (lista ?? []).filter((a) => a.device_id !== id));
      else setFalhou(data.erro || "Não foi possível desconectar.");
    } catch {
      setFalhou("Erro ao conectar. Tente novamente.");
    }
    setDesconectando(null);
  }

  return (
    <Quadro
      id="aparelhos" titulo="Aparelhos conectados" canto={aparelhos && limite !== null ? { texto: `${aparelhos.length} de ${limite} em uso` } : undefined}
      className="flex min-h-0 flex-col gap-3" style={{ ...ordem(1), minHeight: 0, marginTop: 3, scrollMarginTop: "7.5rem" }} // 3 px: a linha encontra a do quadro dourado, que tem a etiqueta maior
    >
      {aparelhos?.length ? (
        <ul className="-mr-2.5 flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-2.5 pt-1 [scrollbar-color:var(--color-linha)_transparent] [scrollbar-width:thin]">
          {aparelhos.map((a) => (
            <li key={a.device_id} className="flex items-center justify-between gap-3 rounded-lg border border-linha bg-[#0d1117]/60 px-3.5 py-2.5">
              <span className="flex min-w-0 items-center gap-2.5">
                <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-green-500" />
                <span className={`truncate ${a.apelido ? "font-medium" : "font-mono text-sm"}`}>{a.apelido || a.device_id}</span>
              </span>
              <button type="button" onClick={() => desconectar(a.device_id)} disabled={desconectando !== null} aria-label={`Desconectar ${a.apelido || a.device_id}`} className="shrink-0 cursor-pointer text-sm text-ouro-forte hover:underline disabled:opacity-60">
                {desconectando === a.device_id ? "Desconectando..." : "Desconectar"}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-2 py-6 text-center">
          {aparelhos ? (
            <>
              <svg viewBox="0 0 24 24" className="h-10 w-10 text-white/25" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true"><path d="M7 2.5h10a1.5 1.5 0 0 1 1.5 1.5v16a1.5 1.5 0 0 1-1.5 1.5H7A1.5 1.5 0 0 1 5.5 20V4A1.5 1.5 0 0 1 7 2.5zM10.5 18.5h3" /></svg>
              <p className="font-semibold">Nenhum aparelho usando a conta agora</p>
              <p className="text-sm text-[#c9ced6]">Quando um aparelho estiver usando o plano, ele aparece aqui.</p>
            </>
          ) : !erro && <p role="status" className="text-apagado">Carregando...</p>}
        </div>
      )}
      {erro && <p role="alert" className="text-center text-sm text-red-400">{erro}</p>}
      {!!aparelhos?.length && <p className="text-sm text-apagado">Trocou de celular? Desconecte o antigo para liberar a vaga.</p>}
    </Quadro>
  );
}

function SeusDados({ cliente }: { cliente: Cliente }) {
  const local = [cliente.cidade, cliente.estado, cliente.pais].filter(Boolean).join(", ");
  return (
    <Quadro titulo="Seus dados" className="flex flex-col justify-between gap-3 sm:px-6" style={ordem(2)}>
      <dl className="grid grid-cols-1 gap-x-6 gap-y-2 pt-1 sm:grid-cols-2">
        {([["Nome", cliente.nome], ["E-mail", cliente.email], ["WhatsApp", cliente.whatsapp], ["Local", local]] as const).map(([titulo, valor]) => (
          <div key={titulo} className="min-w-0">
            <dt className="text-sm text-apagado">{titulo}</dt>
            <dd className="truncate" title={valor || undefined}>{valor || "—"}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => abrirJanela("dados")} className={CONTORNO}>Alterar dados</button>
        <button type="button" onClick={() => abrirJanela("senha")} className={CONTORNO}>Alterar senha</button>
      </div>
    </Quadro>
  );
}
