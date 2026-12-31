// Dar dias a um assinante da Play: adia a próxima cobrança no Google e acerta a validade no banco.
//
// SÓ ADMINISTRAÇÃO: exige `Authorization: Bearer <SUPABASE_SERVICE_KEY>` — quem tem essa chave já manda no banco inteiro,
// então a rota não abre poder novo e não pede segredo novo. Nunca chamar do navegador nem do app.
//
// Corpo: { email, dias (1 a 30) }                                  → SIMULA (o Google confere e não muda nada)
//        { email, consultar: true }                                → SÓ LÊ: o que o Google diz da assinatura (até vencida)
//        { email, dias, aplicar: true, cobrancaAtual: "<ISO>" }    → aplica; `cobrancaAtual` vem da simulação e impede
//                                                                    somar duas vezes
import { createHash, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { clientesPorEmail } from "@/app/api/_lib/email";
import { adiarCobranca, consultarAssinatura } from "@/app/api/_lib/play";

const SUPABASE_URL = process.env.SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY!;
const DIAS_MAX = 30;

const headers = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  "Content-Type": "application/json",
  Prefer: "return=representation",
};

function autorizado(req: NextRequest): boolean {
  if (!SUPABASE_KEY) return false; // sem chave configurada, recusa tudo
  const h = (t: string) => createHash("sha256").update(t).digest();
  return timingSafeEqual(h(req.headers.get("authorization") ?? ""), h(`Bearer ${SUPABASE_KEY}`));
}

/** O que o Google diz da assinatura mais nova da conta. Não grava nada e não devolve o token da compra. */
async function consultar(email: unknown) {
  const clientes = await clientesPorEmail<{ id: string; email: string }>(email, "id");
  if (clientes.length !== 1) return NextResponse.json({ ok: false, motivo: "conta_nao_encontrada" }, { status: 404 });
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/play_subscriptions?cliente_id=eq.${clientes[0].id}` +
      `&order=criado_em.desc&limit=1&select=purchase_token,data_expiracao,status`,
    { headers, cache: "no-store" }
  );
  const subs = await res.json().catch(() => null);
  if (!res.ok || !Array.isArray(subs)) throw new Error(`consulta play_subscriptions falhou: HTTP ${res.status}`);
  if (subs.length === 0) return NextResponse.json({ ok: false, motivo: "sem_assinatura" }, { status: 404 });
  const a = await consultarAssinatura(subs[0].purchase_token);
  return NextResponse.json({
    ok: true,
    banco: { validade: subs[0].data_expiracao, status: subs[0].status },
    google: a && { estado: a.subscriptionState, validade: a.expiryTime, renovaSozinho: a.autoRenewing, plano: a.basePlanId },
  });
}

export async function POST(req: NextRequest) {
  if (!autorizado(req)) return new Response("Unauthorized", { status: 401 });

  try {
    const corpo = await req.json().catch(() => null);
    if (corpo?.consultar === true) return await consultar(corpo.email);
    const dias = corpo?.dias;
    if (!Number.isInteger(dias) || dias < 1 || dias > DIAS_MAX) {
      return NextResponse.json({ ok: false, motivo: `dias deve ser de 1 a ${DIAS_MAX}` }, { status: 400 });
    }
    const simular = corpo.aplicar !== true; // qualquer outra coisa simula
    const esperada = typeof corpo.cobrancaAtual === "string" ? corpo.cobrancaAtual : null;

    const clientes = await clientesPorEmail<{ id: string; email: string }>(corpo.email, "id");
    if (clientes.length !== 1) {
      return NextResponse.json({ ok: false, motivo: "conta_nao_encontrada" }, { status: 404 });
    }

    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/play_subscriptions?cliente_id=eq.${clientes[0].id}&status=eq.ativa` +
        `&data_expiracao=gt.${new Date().toISOString()}&select=purchase_token`,
      { headers, cache: "no-store" }
    );
    const subs = await res.json().catch(() => null);
    if (!res.ok || !Array.isArray(subs)) throw new Error(`consulta play_subscriptions falhou: HTTP ${res.status}`);
    if (subs.length !== 1) {
      return NextResponse.json({ ok: false, motivo: "assinaturas_ativas", quantas: subs.length }, { status: 409 });
    }
    const token: string = subs[0].purchase_token;

    const a = await adiarCobranca(token, dias, simular, esperada);
    if (!a.ok) return NextResponse.json({ ...a, simulacao: simular }, { status: 409 });
    if (simular) return NextResponse.json({ ok: true, simulacao: true, dias, ...a.r });

    // Daqui pra baixo o Google JÁ adiou. Falha no banco não desfaz isso: avisa, em vez de parecer que nada aconteceu.
    // `lt`: a validade só anda pra frente, igual à conceder_play_subscription.
    const nova = a.r.cobrancaNova;
    let bancoOk = nova !== null;
    if (nova) {
      for (const [tabela, coluna] of [["play_subscriptions", "purchase_token"], ["licencas", "play_purchase_token"]]) {
        const up = await fetch(
          `${SUPABASE_URL}/rest/v1/${tabela}?${coluna}=eq.${encodeURIComponent(token)}&data_expiracao=lt.${encodeURIComponent(nova)}`,
          { method: "PATCH", headers, body: JSON.stringify({ data_expiracao: nova }) }
        ).catch(() => null);
        if (!up?.ok) bancoOk = false;
      }
    }
    console.log("admin: cobrança adiada", { cliente: clientes[0].id, dias, de: a.r.cobrancaAtual, para: nova, bancoOk });
    return NextResponse.json({ ok: true, simulacao: false, dias, ...a.r, bancoOk });
  } catch (e) {
    console.error("admin/adiar-cobranca:", e);
    return NextResponse.json({ ok: false, motivo: "erro", detalhe: e instanceof Error ? e.message : "" }, { status: 502 });
  }
}
