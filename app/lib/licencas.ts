import { NOME_NIVEL } from "./precos";

// ADR-MF-XCROSS-022 (2026-11-22): o painel mostra o PLANO da conta (nível, aparelhos + 1 PC, validade, origem), não
// chaves. A `chave` ainda vem do /api/painel porque o /api/reset-device das licenças antigas a usa, mas NÃO é exibida
// (nas licenças novas ela é um identificador interno). Os campos de plano são opcionais: a sessão gravada por um
// login antigo pode não tê-los até o GET /api/painel responder.
export interface Licenca {
  chave: string;
  plano: string;
  valor: number;
  status: string;
  device_id: string | null;
  data_inicio: string | null;
  data_expiracao: string;
  nivel?: string | null;
  origem?: string | null;
  max_dispositivos?: number | null;
  auto_renews?: boolean | null;
}

export function diasRestantes(l: Licenca): number {
  return Math.max(0, Math.ceil((new Date(l.data_expiracao).getTime() - new Date().getTime()) / 86_400_000));
}

export const formatarData = (data: string) => new Date(data).toLocaleDateString("pt-BR");

export const vigente = (l: Licenca) => l.status === "ativa" && diasRestantes(l) > 0;

/** Licença paga que ainda não começou: plano diferente comprado no site espera o atual acabar (sql/15). */
export const estaNaFila = (l: Licenca) => vigente(l) && !!l.data_inicio && new Date(l.data_inicio).getTime() > new Date().getTime();

const ehTeste = (l: Licenca) => l.nivel === "trial" || l.plano === "trial";
export const aparelhosDe = (l: Licenca) => l.max_dispositivos ?? 1;

export function nomeDoPlano(l: Licenca): string {
  const n = l.nivel ?? (l.plano === "trial" ? "trial" : null);
  if (n && n in NOME_NIVEL) return NOME_NIVEL[n as keyof typeof NOME_NIVEL];
  return l.plano ? l.plano.charAt(0).toUpperCase() + l.plano.slice(1) : "Plano";
}

export function textoAparelhos(l: Licenca): string {
  const n = aparelhosDe(l);
  return `${n === 1 ? (ehTeste(l) ? "1 celular" : "1 aparelho") : `${n} aparelhos`} ao mesmo tempo + 1 PC`;
}

const ORIGENS: Record<string, string> = {
  play_billing: "Google Play",
  mercado_pago: "Site (Mercado Pago)",
  admin: "Liberado pelo suporte",
  trial: "Teste grátis",
};
export const textoOrigem = (l: Licenca) => (l.origem ? ORIGENS[l.origem] ?? l.origem : null);

const quando = (data: string | null) => (data ? new Date(data).getTime() : 0);

/**
 * Os planos não se somam: vale UM. `emUso` segue a mesma ordem do banco (mf_plano_da_conta, sql/20): mais aparelhos,
 * depois plano antes de teste, depois a validade mais longa. ⚠️ Ao mudar lá, mude aqui.
 */
export function separarPlanos(licencas: Licenca[]) {
  const valendo = licencas
    .filter((l) => vigente(l) && !estaNaFila(l))
    .sort((a, b) => aparelhosDe(b) - aparelhosDe(a) || Number(ehTeste(a)) - Number(ehTeste(b)) || quando(b.data_expiracao) - quando(a.data_expiracao));
  const naFila = licencas.filter(estaNaFila).sort((a, b) => quando(a.data_inicio) - quando(b.data_inicio));
  const encerrados = licencas.filter((l) => !vigente(l)).sort((a, b) => quando(b.data_expiracao) - quando(a.data_expiracao));
  return { emUso: valendo[0] as Licenca | undefined, cobertos: valendo.slice(1), naFila, encerrados };
}
