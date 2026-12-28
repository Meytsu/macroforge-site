"use client";

import { useEffect } from "react";

/**
 * Os blocos (data-surge) já surgem ao abrir a página, pelo globals.css. Os que estão abaixo da tela, no celular,
 * surgiriam sem ninguém ver: estes surgem quando a rolagem chega neles, uma vez só. Sem JavaScript nada fica escondido.
 */
export default function SurgirAoRolar() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const olho = new IntersectionObserver((vistos) => {
      for (const { isIntersecting, target } of vistos) {
        if (!isIntersecting) continue;
        olho.unobserve(target);
        target.animate(
          [{ opacity: 0, transform: "translateY(28px) scale(.97)" }, { opacity: 1, transform: "none" }],
          { duration: 600, easing: "cubic-bezier(.2, .8, .2, 1)", id: "surge-ao-rolar" },
        );
      }
    });
    for (const bloco of document.querySelectorAll("[data-surge]")) {
      if (bloco.getBoundingClientRect().top >= innerHeight) olho.observe(bloco);
    }
    return () => olho.disconnect();
  }, []);
  return null;
}
