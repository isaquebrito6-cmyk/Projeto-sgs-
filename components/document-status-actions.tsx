"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updatePGR } from "@/app/actions/pgr";
import { updatePCMSOStatus } from "@/app/actions/pcmso";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

const FLOW: Record<
  string,
  { next?: string; label: string; variant: "caution" | "safety" | "danger" | "outline" }[]
> = {
  RASCUNHO: [
    { next: "EM_REVISAO", label: "Enviar para revisão", variant: "caution" },
    { next: "APROVADO", label: "Aprovar", variant: "safety" },
  ],
  EM_REVISAO: [
    { next: "APROVADO", label: "Aprovar", variant: "safety" },
    { next: "RASCUNHO", label: "Voltar a rascunho", variant: "outline" },
  ],
  APROVADO: [{ next: "VENCIDO", label: "Marcar vencido", variant: "danger" }],
  VENCIDO: [{ next: "RASCUNHO", label: "Reabrir como rascunho", variant: "outline" }],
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
            variant={a.variant}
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
