"use client";

import { useEffect, useState } from "react";

/** Troca de item sozinho a cada `ms`; parado com o mouse ou o foco em cima e com "reduzir movimento" no aparelho. */
export function useRodizio(total: number, ms: number, pausado = false) {
  const [atual, setAtual] = useState(0);
  const [emCima, setEmCima] = useState(false);
  const parado = emCima || pausado;

  useEffect(() => {
    if (parado || total < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setAtual((n) => (n + 1) % total), ms);
    return () => clearInterval(id);
  }, [parado, total, ms]);

  const eventos = {
    onMouseEnter: () => setEmCima(true),
    onMouseLeave: () => setEmCima(false),
    onFocus: () => setEmCima(true),
    onBlur: () => setEmCima(false),
  };
  return { atual, setAtual, eventos };
}
