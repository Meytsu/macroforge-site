// ============================================================
// Vagas de aparelho — ADR-MF-XCROSS-021 / ISSUE-MF-145 (2026-10-11).
//
// O plano é da CONTA (Pro 3 · Mega 6 · Ultra 10 aparelhos ao mesmo tempo). Cada
// aparelho com o macro aberto ocupa uma VAGA no banco (`sessoes`), que vence em
// 15 min sem sinal de vida. Quem decide tudo é o banco (funções `mf_*` do sql/10,
// que só o service_role executa); estas rotas só:
//   1) conferem o CRACHÁ (login) e tiram o cliente DELE — nunca do corpo;
//   2) conferem o identificador do aparelho;
//   3) repassam a resposta do banco.
//
// Respostas de negócio ("limite", "desconectada", "sem_plano") voltam com HTTP 200
// e `ok:false` + `codigo` — o app decide pelo `codigo`. HTTP 401 = sem crachá ou
// conta apagada (login de novo); 400 = pedido mal formado; 500 = falha (o app trata
// como "tente de novo" e NÃO derruba quem está usando: a vaga ainda vale até 15 min).
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { crachaDoHeader, emitirCracha } from "@/app/api/_lib/auth";
import { rpc } from "@/app/api/_lib/rpc";

export { rpc };

/** 401 padrão: sem crachá válido. */
export function semCracha() {
  return NextResponse.json(
    { ok: false, erro: "Sessão expirada. Faça login novamente.", codigo: "sem_cracha" },
    { status: 401 }
  );
}

/** 400 padrão: identificador de aparelho ausente ou mal formado. */
export function aparelhoInvalido() {
  return NextResponse.json(
    { ok: false, erro: "Aparelho não identificado", codigo: "aparelho_invalido" },
    { status: 400 }
  );
}

/**
 * Repassa a resposta do banco. Exceção: `conta_inexistente` (o crachá vale 30 dias, mas a conta pode ter sido
 * apagada nesse meio-tempo — ex.: faxina de não confirmados) vira 401, pra o app pedir login de novo.
 */
export function respostaDoBanco(r: unknown, crachaNovo?: string | null) {
  if (r && typeof r === "object" && (r as { codigo?: unknown }).codigo === "conta_inexistente") return semCracha();
  // Só renova pra quem está USANDO (vaga concedida/renovada): resposta "limite"/"sem_plano" não carrega crachá novo.
  if (crachaNovo && r && typeof r === "object" && !Array.isArray(r) && (r as { ok?: unknown }).ok === true) {
    return NextResponse.json({ ...(r as Record<string, unknown>), cracha_novo: crachaNovo });
  }
  return NextResponse.json(r);
}

/**
 * Crachá com mais de 7 dias é RENOVADO na vaga/sinal de vida (devolvido em `cracha_novo`): quem usa o app não
 * cai pro login a cada 30 dias no meio de um macro. Quem fica 30 dias sem abrir o overlay entra de novo, e a
 * renovação para 90 dias depois do último login com senha (crachá roubado não vira acesso eterno).
 */
const RENOVAR_CRACHA_APOS_S = 7 * 24 * 60 * 60;
const RENOVAR_ATE_S_DO_LOGIN = 90 * 24 * 60 * 60;

/** 500 padrão: o app tenta de novo depois (a vaga continua valendo até vencer). */
export function falha(rota: string, e: unknown) {
  console.error(`[${rota}] erro:`, e);
  return NextResponse.json(
    { ok: false, erro: "Falha no servidor. Tente novamente.", codigo: "erro_interno" },
    { status: 500, headers: { "Cache-Control": "no-store" } }
  );
}

// Caracteres que o Postgres recusa (NUL) ou que não fazem sentido num nome: controle C0 e DEL.
const CONTROLE = /[\u0000-\u001f\u007f]/g;
// Metade de um emoji sem a outra metade: o Postgres recusa ("Unicode low surrogate...") e a vaga daria 500 sempre.
const SURROGATE_SOLTO = /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g;

/**
 * Identificador do aparelho (ANDROID_ID no app, hexadecimal). Mesma regra da tabela `sessoes`:
 * não vazio e até 128 caracteres. Recusa caractere de controle e emoji. Devolve null se inválido.
 */
export function lerAparelho(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const d = valor.trim();
  if (d.length < 1 || d.length > 128) return null;
  if (/[\u0000-\u001f\u007f\uD800-\uDFFF]/.test(d)) return null;
  return d;
}

/** Apelido do aparelho (ex.: modelo do celular). Opcional, até 80 caracteres (contados como o Postgres conta). */
export function lerApelido(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  const limpo = valor.replace(CONTROLE, "").replace(SURROGATE_SOLTO, "").trim();
  const a = Array.from(limpo).slice(0, 80).join("").trim();
  return a.length > 0 ? a : null;
}

/**
 * Cliente do crachá + corpo JSON (vazio se não vier). Com `renovar: true` (vaga e sinal de vida), também o crachá
 * renovado quando o atual já passou de 7 dias.
 */
export async function lerPedido(req: NextRequest, opcoes?: { renovar?: boolean }): Promise<{
  clienteId: string | null;
  body: Record<string, unknown>;
  crachaNovo: string | null;
}> {
  const c = await crachaDoHeader(req.headers.get("authorization"));
  const body = req.method === "GET" ? {} : await req.json().catch(() => ({}));
  let crachaNovo: string | null = null;
  const agora = Date.now() / 1000;
  if (opcoes?.renovar && c && c.emitidoEm && agora - c.emitidoEm > RENOVAR_CRACHA_APOS_S) {
    const loginEm = c.loginEm ?? c.emitidoEm; // crachá de antes desta regra: conta a partir da emissão
    if (agora - loginEm < RENOVAR_ATE_S_DO_LOGIN) {
      crachaNovo = await emitirCracha(c.clienteId, c.email ?? "", loginEm);
    }
  }
  return {
    clienteId: c ? c.clienteId : null,
    body: body && typeof body === "object" ? (body as Record<string, unknown>) : {},
    crachaNovo,
  };
}

/**
 * Trava do teste grátis (sql/13 `mf_trial_conferir_aparelho`): conta em trial só usa aparelho que não gastou o
 * teste em OUTRA conta (o trial do PC nasce sem aparelho, então a vaga sozinha não vê isso). Chamada no
 * `sessao/iniciar` E no `sessao/sinal` (o sinal também pega vaga nova quando a anterior venceu).
 * Devolve a recusa do banco (`{ok:false, codigo:"trial_aparelho_usado", erro}`) ou null = pode seguir.
 * TRANSIÇÃO: se a função ainda não existe no banco (site publicado antes do sql/13), NÃO bloqueia e grita no log —
 * tirar este desvio depois que o sql/13 estiver aplicado. Outras falhas sobem (viram 500: não libera por engano).
 */
export async function recusaDoTrial(clienteId: string, device: string, rota: string): Promise<object | null> {
  try {
    const t = await rpc("mf_trial_conferir_aparelho", { p_cliente_id: clienteId, p_device_id: device });
    if (t && typeof t === "object" && (t as { ok?: unknown }).ok === false) return t as object;
    return null;
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (msg.includes("PGRST202") || /falhou: 404/.test(msg)) {
      console.error(`[${rota}] mf_trial_conferir_aparelho não existe no banco (sql/13 não aplicado?) — seguindo SEM a trava de trial.`);
      return null;
    }
    throw e;
  }
}

/**
 * (2026-12-04, sql/21) A última resolução de tela do app ("1920x1080") vem no sinal de vida — o banco guarda em
 * clientes.ultima_resolucao (substitui a anterior) para o suporte ver de cara. NUNCA derruba o sinal: valor estranho é
 * ignorado e falha do banco (ex.: o sql/21 ainda não rodou) só vai para o log.
 */
/** A versão do app e a do pacote comum do robô novo (sql/22) — o app 1.4.0+ manda no sinal de vida:
 *  { versao_app_code: 17, versao_app_nome: "1.4.0", versao_comum: 3 }. Nunca derruba o sinal (o banco só grava quando
 *  mudou ou de hora em hora). App antigo (sem os campos) = nada a fazer. */
export async function anotarVersao(clienteId: string, body: Record<string, unknown>): Promise<void> {
  const code = Number(body.versao_app_code);
  if (!Number.isInteger(code) || code < 1 || code > 2100000000) return;
  const nome = typeof body.versao_app_nome === "string" && /^[0-9]{1,3}(\.[0-9]{1,4}){1,3}[A-Za-z0-9._-]{0,20}$/.test(body.versao_app_nome)
    ? body.versao_app_nome : null;
  const comumNum = Number(body.versao_comum);
  const comum = Number.isInteger(comumNum) && comumNum >= 1 && comumNum <= 1000000 ? comumNum : null;
  try {
    await rpc("mf_anotar_versao", { p_cliente_id: clienteId, p_code: code, p_nome: nome, p_comum: comum });
  } catch (e) {
    console.warn("[anotarVersao] ignorado:", e instanceof Error ? e.message : e);
  }
}

export async function anotarResolucao(clienteId: string, valor: unknown): Promise<void> {
  if (typeof valor !== "string") return;
  const r = valor.trim().toLowerCase().replace("×", "x");
  if (!/^[0-9]{3,5}x[0-9]{3,5}$/.test(r)) return;
  try {
    await rpc("mf_anotar_resolucao", { p_cliente_id: clienteId, p_resolucao: r });
  } catch (e) {
    console.warn("[anotarResolucao] ignorado:", e instanceof Error ? e.message : e);
  }
}
