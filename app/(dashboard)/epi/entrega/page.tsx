import Link from "next/link";
import { HardHat, ArrowLeft } from "lucide-react";
import { EpiEntregaForm } from "@/components/epi-entrega-form";
import { requireUser } from "@/lib/tenant";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EpiEntregaPage() {
  const user = await requireUser();
  if (
    user.role !== "ENCARGADO" &&
    user.role !== "EMPRESA" &&
    user.role !== "ADMIN"
  ) {
    redirect("/dashboard");
  }

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-sgs-900 flex items-center gap-2">
            <HardHat className="w-7 h-7 text-safety-green" />
            Entrega de EPI
          </h1>
          <p className="text-slate-500 mt-1 text-sm">
            Identifique o colaborador pelo QR da carteirinha e registre a entrega rapidamente.
          </p>
        </div>
        {user.role !== "ENCARGADO" && (
          <Link
            href="/epi"
            className="text-sm text-sgs-700 hover:underline flex items-center gap-1 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            Catálogo
          </Link>
        )}
      </div>

      <EpiEntregaForm />
    </div>
  );
}
