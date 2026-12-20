// GET /api/robo/pacotes — os pacotes do ROBÔ NOVO da conta (app 1.4.0+; sql/22, 2026-12-20).
// Header: Authorization: Bearer <crachá>
// Resposta (HTTP 200): { ok, agora, plano_ativo, pacotes: [{ id, tipo ("comum" | "dg"), titulo, ordem, versao,
//                        min_versao_app, notas, sha256, tamanho, liberado }] }
// O "comum" traz tudo o que é comum (TG, Unon, Loja, mapa/GPS, HUD, telas de DG); cada DG só os mestres dela. A 1.3.5
// continua na /api/forjados (pacotes_dg) — nada daqui muda o que ela recebe. Quem decide o "liberado" é o banco.
import { NextRequest } from "next/server";
import { falha, lerPedido, respostaDoBanco, rpc, semCracha } from "@/app/api/_lib/vagas";

export async function GET(req: NextRequest) {
  try {
    const { clienteId } = await lerPedido(req);
    if (!clienteId) return semCracha();
    const r = await rpc("mf_pacotes_robo_da_conta", { p_cliente_id: clienteId });
    return respostaDoBanco(r);
  } catch (e) {
    return falha("robo/pacotes", e);
  }
}
