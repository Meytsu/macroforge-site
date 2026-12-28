"use client";

import { useState } from "react";
import { abrirJanela } from "./Janela";
import Quadro from "./Quadro";

export default function CadastroRapido() {
  const [email, setEmail] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        abrirJanela("cadastro", email.trim());
      }}
    >
      <Quadro titulo="Crie sua conta grátis" destaque>
      <label htmlFor="email-rapido" className="block text-center text-[#c9ced6]">3 dias de teste com tudo liberado.</label>
      <div className="mt-2 flex gap-2">
        <input
          id="email-rapido"
          type="email"
          required
          autoComplete="email"
          placeholder="Seu e-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="min-w-0 flex-1 rounded-lg border border-linha bg-[#0d1117] px-4 py-3 text-white lg:[@media(max-height:800px)]:py-2.5 placeholder:text-apagado"
        />
        <button type="submit" className="cursor-pointer rounded-lg bg-ouro px-6 font-semibold text-[#0d1117] transition-colors hover:bg-ouro-forte">
          Continuar
        </button>
      </div>
      </Quadro>
    </form>
  );
}
