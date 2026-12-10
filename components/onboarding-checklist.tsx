import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type OnboardingStep = {
  id: string;
  label: string;
  href: string;
  done: boolean;
};

export function OnboardingChecklist({ steps }: { steps: OnboardingStep[] }) {
  const total = steps.length;
  const done = steps.filter((s) => s.done).length;
  if (done === total) return null;

  return (
    <Card className="border-sgs-200 bg-gradient-to-br from-sgs-50 to-white">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Primeiros passos</CardTitle>
        <p className="text-sm text-slate-500">
          Configure o sistema na ordem recomendada ({done}/{total})
        </p>
        <div className="h-2 rounded-full bg-slate-100 overflow-hidden mt-2">
          <div
            className="h-full bg-sgs-600 transition-all"
            style={{ width: `${Math.round((done / total) * 100)}%` }}
          />
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {steps.map((s) => (
          <Link
            key={s.id}
            href={s.href}
            className="flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm hover:bg-white transition"
          >
            {s.done ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <Circle className="w-5 h-5 text-slate-300 shrink-0" />
            )}
            <span className={s.done ? "text-slate-500 line-through" : "font-medium text-slate-800"}>
              {s.label}
            </span>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
