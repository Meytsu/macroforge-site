import { NextResponse } from "next/server";
import { HISTORICO } from "../../lib/app-versoes";

// Versão mais recente do app MacroForge (MF-114). O app consulta isto pra:
//  - mostrar o changelog na tela "Sobre" (e, desde a 1.3.1, o histórico de versões);
//  - avisar "Atualização disponível" quando versionCode do servidor > o do app.
//
// COMO ATUALIZAR A CADA RELEASE: acrescente a versão no TOPO do HISTORICO em app/lib/app-versoes.ts (a mesma
// lista alimenta a página pública /changelog). Só DEPOIS que o Google aprovar a versão.

const ATUAL = HISTORICO[0];

const APP_VERSION = {
  versionCode: ATUAL.versionCode, // <-- bater com app/app/build.gradle.kts (defaultConfig.versionCode)
  versionName: ATUAL.versionName,
  // Distribuição via Google Play: instalado pela Play, o app abre a página da Play (market://details).
  // Este apkUrl é só FALLBACK (ex.: emulador sem Play) → aponta pra página do app na Play.
  apkUrl: "https://play.google.com/store/apps/details?id=com.henrique.macroforge",
  // Mudanças da versão atual (os apps até a 1.3.0 só leem este campo).
  changelog: ATUAL.changelog,
  // Todas as versões, da mais nova para a mais antiga (a tela Sobre da 1.3.1+ mostra as anteriores).
  historico: HISTORICO,
  // true = update importante (o app pode insistir mais). Por padrão false (não força).
  obrigatorio: false,
};

export async function GET() {
  return NextResponse.json(APP_VERSION, {
    // Cache curto na borda: o app não precisa de tempo-real, mas pega updates rápido.
    headers: { "Cache-Control": "public, max-age=300" },
  });
}
