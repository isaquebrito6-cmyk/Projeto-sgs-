import { textoIntegracaoNR9 } from "@/lib/pgr-nr1";

/** Bloco de integração NR-9 para o documento do PGR */
export function PGRBlocoNR9() {
  return (
    <section className="px-6 py-5 border-b border-slate-300">
      <h2 className="font-bold text-sm uppercase tracking-wide border-b border-slate-300 pb-1 mb-3">
        4.1 Integração com a NR-9 (agentes físicos, químicos e biológicos)
      </h2>
      <pre className="text-xs sm:text-sm whitespace-pre-wrap font-sans leading-relaxed">
        {textoIntegracaoNR9()}
      </pre>
      <p className="text-[10px] text-slate-600 mt-2">
        Os itens do inventário classificados como Físico, Químico ou Biológico observam os critérios da NR-9
        quanto à identificação da exposição, avaliação e medidas de controle, no âmbito deste PGR (NR-1).
      </p>
    </section>
  );
}
