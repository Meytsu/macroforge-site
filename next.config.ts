import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ninguém enquadra o site num iframe (clickjacking — achado do pentest de 2026-10-11). A CSP aqui tem SÓ
  // `frame-ancestors`: não restringe scripts, imagens nem os vídeos do YouTube que a landing embute.
  // As páginas /login e /cadastro viraram janelas (app/components/Janela.tsx): o endereço antigo abre o início com a
  // janela aberta. ⚠️ O app (LoginActivity) e o PC (janela/login.py) abrem /cadastro: não tirar.
  async redirects() {
    return [
      { source: "/login", destination: "/?entrar", permanent: false },
      { source: "/cadastro", destination: "/?cadastro", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
        ],
      },
    ];
  },
};

export default nextConfig;
