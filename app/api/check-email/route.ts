import { NextRequest, NextResponse } from "next/server";
import { clientesPorEmail } from "@/app/api/_lib/email";


export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email || !email.includes("@")) {
      return NextResponse.json({ exists: false });
    }

    const data = await clientesPorEmail<{ id: string; email: string; senha_hash: string | null }>(email, "id,senha_hash");

    if (data.length === 0) {
      return NextResponse.json({ exists: false });
    }

    const temSenha = !!data[0].senha_hash;
    return NextResponse.json({ exists: true, temSenha });
  } catch {
    return NextResponse.json({ exists: false, erro: true });
  }
}
