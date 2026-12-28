import Link from "next/link";

const LINKS = [["Privacidade", "/privacidade"], ["Termos", "/termos"], ["Excluir conta", "/excluir-conta"]] as const;

export default function Rodape() {
  return (
    <footer className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-apagado lg:justify-between">
      <p>MacroForge © 2026. Todos os direitos reservados.</p>
      <nav aria-label="Rodapé" className="flex flex-wrap justify-center gap-x-5 gap-y-1">
        {LINKS.map(([t, h]) => <Link key={h} href={h} className="hover:text-white">{t}</Link>)}
        <a href="https://wa.me/5581973197753" target="_blank" rel="noopener noreferrer" className="hover:text-white">Suporte no WhatsApp</a>
      </nav>
    </footer>
  );
}
