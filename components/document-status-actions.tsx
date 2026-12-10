"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updatePGR } from "@/app/actions/pgr";
import { updatePCMSOStatus } from "@/app/actions/pcmso";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

const FLOW: Record<string, { next?: string; label: string }[]> = {
  RASCUNHO: [
    { next: "EM_REVISAO", label: "Enviar para revisão" },
    { next: "APROVADO", label: "Aprovar" },
  ],
  EM_REVISAO: [
    { next: "APROVADO", label: "Aprovar" },
    { next: "RASCUNHO", label: "Voltar a rascunho" },
  ],
  APROVADO: [{ next: "VENCIDO", label: "Marcar vencido" }],
  VENCIDO: [{ next: "RASCUNHO", label: "Reabrir como rascunho" }],
};

export function DocumentStatusActions({
  tipo,
  id,
  status,
}: {
  tipo: "pgr" | "pcmso";
  id: string;
  status: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const acoes = FLOW[status] || [];

  async function mudar(novo: string) {
    setLoading(true);
    try {
      const res =
        tipo === "pgr"
          ? await updatePGR(id, { status: novo })
          : await updatePCMSOStatus(id, novo);
      if (res && "error" in res) {
        toast(res.error || "Falha ao atualizar status", "error");
      } else {
        toast(`Status atualizado para ${novo.replace("_", " ")}.`, "success");
        router.refresh();
      }
    } catch {
      toast("Erro ao atualizar status.", "error");
    } finally {
      setLoading(false);
    }
  }

  if (acoes.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {acoes.map((a) =>
        a.next ? (
          <Button
            key={a.next}
            type="button"
            size="sm"
            variant={a.next === "APROVADO" ? "default" : "outline"}
            className={a.next === "APROVADO" ? "bg-sgs-700 hover:bg-sgs-800" : ""}
            disabled={loading}
            onClick={() => mudar(a.next!)}
          >
            {a.label}
          </Button>
        ) : null
      )}
    </div>
  );
}
