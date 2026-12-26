// ============================================================
// E-mail do cliente: maiúscula/minúscula e espaço nas pontas NÃO diferenciam conta.
//
// Fonte única. O teclado do celular põe a 1ª letra em maiúscula sozinho e o login respondia "E-mail nao encontrado"
// para conta que existia (2026-12-26). Conta nova é gravada em minúsculas; as antigas gravadas com maiúscula
// continuam sendo achadas, sem mexer no banco.
// ============================================================

const SUPABASE_URL = process.env.SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY!;

/** Forma única do e-mail: sem espaço nas pontas, em minúsculas. O que não é texto vira "". */
export function normalizarEmail(email: unknown): string {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

/**
 * Clientes com este e-mail, ignorando maiúsculas (no máximo 1, salvo contas repetidas antigas). Lança erro se o banco falhar.
 *
 * `ilike` tem curingas: `_` e `%` (escapados aqui) e `*` (o PostgREST troca por `%`, sem escape possível). Por isso a
 * comparação que VALE é a exata, em código, no fim: um curinga nunca pode devolver a conta de outra pessoa.
 */
export async function clientesPorEmail<T extends { email: string }>(email: unknown, campos: string): Promise<T[]> {
  const alvo = normalizarEmail(email);
  if (!alvo || !alvo.includes("@")) return [];

  const filtro = alvo.includes("*")
    ? `eq.${encodeURIComponent(alvo)}`
    : `ilike.${encodeURIComponent(alvo.replace(/[\\%_]/g, "\\$&"))}`;
  const res = await fetch(`${SUPABASE_URL}/rest/v1/clientes?email=${filtro}&select=email,${campos}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
  });
  const linhas = await res.json().catch(() => null);
  if (!res.ok || !Array.isArray(linhas)) throw new Error(`consulta clientes por e-mail falhou: HTTP ${res.status}`);

  const iguais = (linhas as T[]).filter((c) => normalizarEmail(c.email) === alvo);
  // Se um dia houver duas contas que só diferem na maiúscula, a digitada exatamente igual vem primeiro.
  const digitado = typeof email === "string" ? email.trim() : "";
  return iguais.sort((a, b) => Number(b.email === digitado) - Number(a.email === digitado));
}
