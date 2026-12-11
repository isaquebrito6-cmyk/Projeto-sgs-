import { cn } from "@/lib/utils";
import { NIVEL_RISCO_LABELS, TIPO_RISCO_LABELS } from "@/types";
import type { NivelRisco, TipoRisco } from "@prisma/client";

export type MatrizItem = {
  id: string;
  probabilidade: number | null;
  severidade: number | null;
  nivelRisco: NivelRisco | null;
  setorNome?: string | null;
  risco: { nome: string; tipo: TipoRisco };
};

function scoreToNivel(score: number): NivelRisco {
  if (score <= 4) return "BAIXO";
  if (score <= 9) return "MEDIO";
  if (score <= 16) return "ALTO";
  return "MUITO_ALTO";
}

function cellBg(p: number, s: number) {
  const score = p * s;
  if (score <= 4) return "bg-emerald-200/90 text-emerald-950";
  if (score <= 9) return "bg-amber-200/90 text-amber-950";
  if (score <= 16) return "bg-orange-300/90 text-orange-950";
  return "bg-red-400/90 text-red-950";
}

/**
 * Matriz de avaliação qualitativa 5×5 (P × S) — metodologia do PGR (NR-1).
 * Células listam riscos posicionados por probabilidade (eixo Y) e severidade (eixo X).
 */
export function PGRMatrizRiscos({
  itens,
  compact = false,
}: {
  itens: MatrizItem[];
  compact?: boolean;
}) {
  const grid: MatrizItem[][][] = Array.from({ length: 5 }, () =>
    Array.from({ length: 5 }, () => [])
  );

  for (const item of itens) {
    const p = item.probabilidade;
    const s = item.severidade;
    if (!p || !s || p < 1 || p > 5 || s < 1 || s > 5) continue;
    grid[5 - p][s - 1].push(item);
  }

  const contagem = {
    BAIXO: 0,
    MEDIO: 0,
    ALTO: 0,
    MUITO_ALTO: 0,
    SEM: 0,
  };
  for (const i of itens) {
    if (i.nivelRisco && i.nivelRisco in contagem) contagem[i.nivelRisco]++;
    else contagem.SEM++;
  }

  const psico = itens.filter((i) => i.risco.tipo === "PSICOSSOCIAL");

  return (
    <div className={cn("space-y-4", compact && "space-y-2")}>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className={cn("font-semibold text-sgs-900", compact ? "text-sm" : "text-lg")}>
            Matriz de riscos (Probabilidade × Severidade)
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Nível = P × S · Baixo ≤4 · Médio ≤9 · Alto ≤16 · Muito alto &gt;16 (NR-1)
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold">
          <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5">
            Baixo {contagem.BAIXO}
          </span>
          <span className="rounded-full bg-amber-100 text-amber-900 px-2 py-0.5">
            Médio {contagem.MEDIO}
          </span>
          <span className="rounded-full bg-orange-100 text-orange-900 px-2 py-0.5">
            Alto {contagem.ALTO}
          </span>
          <span className="rounded-full bg-red-100 text-red-800 px-2 py-0.5">
            Muito alto {contagem.MUITO_ALTO}
          </span>
          {contagem.SEM > 0 && (
            <span className="rounded-full bg-slate-100 text-slate-600 px-2 py-0.5">
              Sem P/S {contagem.SEM}
            </span>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="inline-grid gap-1 min-w-[320px]" style={{ gridTemplateColumns: "auto repeat(5, minmax(3.5rem, 1fr))" }}>
          <div />
          {[1, 2, 3, 4, 5].map((s) => (
            <div key={`h-${s}`} className="text-center text-[10px] font-bold text-slate-600 pb-1">
              S{s}
            </div>
          ))}

          {[5, 4, 3, 2, 1].map((p, rowIdx) => (
            <>
              <div
                key={`lab-${p}`}
                className="flex items-center justify-end pr-1 text-[10px] font-bold text-slate-600"
              >
                P{p}
              </div>
              {[1, 2, 3, 4, 5].map((s) => {
                const cell = grid[rowIdx][s - 1];
                const score = p * s;
                return (
                  <div
                    key={`c-${p}-${s}`}
                    className={cn(
                      "rounded-md border border-black/10 min-h-[3.25rem] p-1 flex flex-col",
                      cellBg(p, s),
                      compact && "min-h-[2.5rem]"
                    )}
                    title={`P${p} × S${s} = ${score} (${NIVEL_RISCO_LABELS[scoreToNivel(score)]})`}
                  >
                    <span className="text-[9px] font-bold opacity-70">{score}</span>
                    <div className="flex-1 space-y-0.5 mt-0.5">
                      {cell.slice(0, compact ? 2 : 4).map((it) => (
                        <p
                          key={it.id}
                          className="text-[9px] leading-tight font-medium truncate"
                          title={`${it.risco.nome}${it.setorNome ? ` · ${it.setorNome}` : ""}`}
                        >
                          {it.risco.nome}
                        </p>
                      ))}
                      {cell.length > (compact ? 2 : 4) && (
                        <p className="text-[9px] opacity-70">+{cell.length - (compact ? 2 : 4)}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </>
          ))}
        </div>
        <p className="text-[10px] text-slate-500 mt-2">
          Eixo vertical: Probabilidade (P1 rara → P5 quase certa). Eixo horizontal: Severidade (S1
          leve → S5 catastrófica).
        </p>
      </div>

      {psico.length > 0 && (
        <div className="rounded-lg border border-violet-200 bg-violet-50/80 px-3 py-2 text-xs text-violet-950">
          <p className="font-semibold">Fatores psicossociais no inventário ({psico.length})</p>
          <p className="mt-1 text-violet-900/90">
            Conforme NR-1 (1.5.3.1.4) e NR-17: registrados com o mesmo rigor dos demais riscos —
            descrição concreta ligada à organização do trabalho, avaliação P×S e medidas no plano de
            ação. Preferir fatores específicos (ex.: sobrecarga de demandas) em vez de rótulos
            genéricos.
          </p>
          <ul className="mt-2 flex flex-wrap gap-1">
            {psico.map((i) => (
              <li
                key={i.id}
                className="rounded-full bg-white border border-violet-200 px-2 py-0.5 text-[10px] font-medium"
              >
                {i.risco.nome}
                {i.nivelRisco ? ` · ${NIVEL_RISCO_LABELS[i.nivelRisco]}` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}

      {itens.length === 0 && (
        <p className="text-sm text-slate-500">
          Nenhum risco no inventário ainda. Adicione itens com probabilidade e severidade para
          preencher a matriz.
        </p>
      )}
    </div>
  );
}
