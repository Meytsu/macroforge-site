// POST /api/robo/baixar — link TEMPORÁRIO (2 min) para baixar um pacote do ROBÔ NOVO (o comum ou uma DG; sql/22).
// Corpo: { id }   ·   Header: Authorization: Bearer <crachá>
// Respostas (HTTP 200): { ok:true, url, sha256, versao, tamanho }   → o app baixa, confere o sha256 e instala
//                       { ok:false, codigo:"sem_plano" | "nao_existe" }
//            (HTTP 429)  { ok:false, codigo:"muitos_pedidos" }  → o MESMO limite de links do /api/forjados/baixar
// O bucket é o mesmo (pacotes-dg, PRIVADO), na pasta robo/<id>/ — sem este link assinado ninguém baixa nada.
import { NextRequest, NextResponse } from "next/server";
import { falha, lerPedido, respostaDoBanco, rpc, semCracha } from "@/app/api/_lib/vagas";

const SUPABASE_URL = process.env.SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY!;
const BUCKET = "pacotes-dg";
const VALIDADE_LINK_S = 120;

export async function POST(req: NextRequest) {
  try {
    const { clienteId, body } = await lerPedido(req);
    if (!clienteId) return semCracha();
    const id = typeof body.id === "string" ? body.id.trim() : "";
    if (!/^[a-z0-9_]{1,40}$/.test(id)) {
      return NextResponse.json({ ok: false, erro: "pacote inválido", codigo: "invalido" }, { status: 400 });
    }
    const lim = await rpc("mf_forjados_limite", { p_cliente_id: clienteId, p_tipo: "baixar" }).catch((e) => {
      console.error("[robo/baixar] limite indisponível, seguindo sem:", e);
      return { ok: true };
    });
    if (!lim?.ok) {
      if (lim?.codigo === "conta_inexistente") return semCracha();
      return NextResponse.json(lim ?? { ok: false, codigo: "muitos_pedidos" }, { status: 429 });
    }
    const r = await rpc("mf_pacote_robo_para_baixar", { p_cliente_id: clienteId, p_id: id });
    if (!r || r.ok !== true) return respostaDoBanco(r);
    // O caminho vem do banco e já passou pela CHECK (`robo/<id>/<arquivo>.zip`, só caracteres seguros).
    const arquivo = String(r.arquivo);
    const res = await fetch(`${SUPABASE_URL}/storage/v1/object/sign/${BUCKET}/${arquivo}`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ expiresIn: VALIDADE_LINK_S }),
      cache: "no-store",
    });
    const assinado = await res.json().catch(() => null);
    const caminho = assinado?.signedURL ?? assinado?.signedUrl;
    if (!res.ok || typeof caminho !== "string") {
      throw new Error(`assinar ${arquivo} falhou: HTTP ${res.status}`);
    }
    return NextResponse.json({
      ok: true,
      url: `${SUPABASE_URL}/storage/v1${caminho}`,
      sha256: r.sha256,
      versao: r.versao,
      tamanho: r.tamanho,
    });
  } catch (e) {
    return falha("robo/baixar", e);
  }
}
