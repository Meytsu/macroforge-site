import { NextRequest, NextResponse } from "next/server";
import { normalizarEmail } from "@/app/api/_lib/email";

const SUPABASE_URL = process.env.SUPABASE_URL!;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_KEY!;

const headers = {
  apikey: SUPABASE_KEY,
  Authorization: `Bearer ${SUPABASE_KEY}`,
  "Content-Type": "application/json",
};

export async function POST(req: NextRequest) {
  try {
    const { email: emailDigitado, codigo } = await req.json();
    const email = normalizarEmail(emailDigitado); // o código é gravado com o e-mail normalizado

    if (!email || !codigo) {
      return NextResponse.json({ error: "Dados incompletos" }, { status: 400 });
    }

    // Normaliza (maiúsculas/sem espaço) — o código gerado é alfanumérico maiúsculo.
    const cod = String(codigo).trim().toUpperCase();

    // Busca o codigo mais recente nao usado
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/codigos_recuperacao?email=eq.${encodeURIComponent(email)}&codigo=eq.${encodeURIComponent(cod)}&usado=eq.false&order=criado_em.desc&limit=1`,
      { headers }
    );
    const codigos = await res.json();

    if (codigos.length === 0) {
      return NextResponse.json({ error: "Código incorreto" }, { status: 401 });
    }

    const registro = codigos[0];

    // Verifica se expirou
    if (new Date(registro.expira_em) < new Date()) {
      return NextResponse.json({ error: "Código expirado. Solicite um novo." }, { status: 410 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Erro na verificacao:", error);
    return NextResponse.json({ error: "Erro no servidor" }, { status: 500 });
  }
}
