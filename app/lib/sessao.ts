"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { Licenca } from "./licencas";

export interface Cliente {
  id: string;
  nome: string;
  email: string;
  whatsapp: string | null;
  pais: string | null;
  estado: string | null;
  cidade: string | null;
  email_confirmado?: boolean;
  data_cadastro?: string;
}

export interface Sessao {
  cliente: Cliente;
  licencas: Licenca[];
  token?: string; // crachá (JWT) emitido no login — enviado nas chamadas autenticadas
}

// A sessão do login mora no sessionStorage (some ao fechar a aba). O sessionStorage não avisa mudanças da própria aba:
// quem grava por aqui avisa, e o menu, o painel e as janelas da conta se atualizam juntos.
const CHAVE = "macroforge_session";
const MUDOU = "mf-sessao";

const ler = () => sessionStorage.getItem(CHAVE);
const assinar = (avisar: () => void) => {
  window.addEventListener(MUDOU, avisar);
  return () => window.removeEventListener(MUDOU, avisar);
};

function abrir(guardada: string | null): Sessao | null {
  if (!guardada) return null;
  try {
    const s = JSON.parse(guardada);
    return s?.cliente ? { ...s, licencas: Array.isArray(s.licencas) ? s.licencas : [] } : null;
  } catch {
    return null;
  }
}

export const lerSessao = () => abrir(ler());

export function gravarSessao(mudancas: Partial<Sessao>) {
  sessionStorage.setItem(CHAVE, JSON.stringify({ ...lerSessao(), ...mudancas }));
  window.dispatchEvent(new Event(MUDOU));
}

/** Só com o `false` do banco: sessão antiga, sem o campo, não acusa ninguém. */
export const faltaConfirmar = (s: Sessao | null | undefined) => s?.cliente.email_confirmado === false;

/** Recado de quem acabou de entrar sem o e-mail confirmado: a página seguinte abre a janela do código, uma vez. */
export const PEDIR_CONFIRMACAO = "mf-pedir-confirmacao";

export function sairDaConta() {
  sessionStorage.removeItem(CHAVE);
  window.location.assign("/");
}

/** undefined = ainda carregando (no servidor não existe sessionStorage); null = ninguém entrou. */
export function useSessao(): Sessao | null | undefined {
  const guardada = useSyncExternalStore(assinar, ler, () => undefined);
  return useMemo(() => (guardada === undefined ? undefined : abrir(guardada)), [guardada]);
}
