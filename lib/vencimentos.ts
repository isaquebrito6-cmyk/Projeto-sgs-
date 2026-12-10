/** Alertas de vencimento — ASO, treinamentos, CA de EPI */

export type AlertaVencimento = {
  id: string;
  tipo: "ASO" | "TREINAMENTO" | "EPI_CA" | "EXAME_PENDENTE";
  titulo: string;
  detalhe: string;
  dataRef: Date | null;
  dias: number; // negativos = vencido
  href: string;
  severidade: "vencido" | "urgente" | "atencao";
};

const MS_DIA = 24 * 60 * 60 * 1000;

export function diasAte(data: Date, agora = new Date()) {
  const a = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
  const b = new Date(data.getFullYear(), data.getMonth(), data.getDate());
  return Math.round((b.getTime() - a.getTime()) / MS_DIA);
}

export function severidadePorDias(dias: number): AlertaVencimento["severidade"] {
  if (dias < 0) return "vencido";
  if (dias <= 15) return "urgente";
  return "atencao";
}

export function labelDias(dias: number) {
  if (dias < 0) return `Vencido há ${Math.abs(dias)} dia(s)`;
  if (dias === 0) return "Vence hoje";
  if (dias === 1) return "Vence amanhã";
  return `Vence em ${dias} dias`;
}
