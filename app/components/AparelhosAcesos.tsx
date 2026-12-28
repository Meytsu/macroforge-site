import { APARELHOS_DO_NIVEL } from "@/app/lib/precos";

const MAIS_APARELHOS = Math.max(...Object.values(APARELHOS_DO_NIVEL));

/** Um celular por aparelho do maior plano; os que o plano dá ficam acesos. */
export default function AparelhosAcesos({ quantos }: { quantos: number }) {
  return (
    <div aria-hidden="true" className="flex gap-1.5">
      {Array.from({ length: MAIS_APARELHOS }, (_, i) => (
        <svg key={i} viewBox="0 0 14 22" className={`h-7 w-auto transition-colors duration-300 xl:[@media(min-height:900px)]:h-10 ${i < quantos ? "text-ouro-forte" : "text-white/15"}`}>
          <rect x="1" y="1" width="12" height="20" rx="2.5" fill="currentColor" fillOpacity={i < quantos ? 0.2 : 0} stroke="currentColor" strokeWidth="1.5" />
          <path d="M5.5 18h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      ))}
    </div>
  );
}
