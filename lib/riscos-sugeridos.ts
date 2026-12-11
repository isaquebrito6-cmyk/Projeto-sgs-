/** Riscos ocupacionais comuns para agilizar o inventário (NR-1 / NR-17) */
import type { TipoRisco } from "@prisma/client";

export type RiscoSugerido = {
  nome: string;
  tipo: TipoRisco;
  fonteGeradora?: string;
  /** Orientação extra (ex.: psicossociais NR-1/NR-17) */
  orientacao?: string;
};

export const RISCOS_SUGERIDOS: RiscoSugerido[] = [
  // Físicos
  { nome: "Ruído", tipo: "FISICO", fonteGeradora: "Máquinas, ferramentas, ambiente" },
  { nome: "Vibração de corpo inteiro / mãos e braços", tipo: "FISICO", fonteGeradora: "Equipamentos motorizados" },
  { nome: "Calor / exposição térmica", tipo: "FISICO", fonteGeradora: "Processos, fornos, ambiente externo" },
  { nome: "Frio", tipo: "FISICO", fonteGeradora: "Câmaras frias, ambiente externo" },
  { nome: "Radiação não ionizante", tipo: "FISICO", fonteGeradora: "Solda, UV, laser" },
  { nome: "Iluminação inadequada", tipo: "FISICO", fonteGeradora: "Ambiente de trabalho" },
  // Químicos
  { nome: "Poeira / aerodispersoides", tipo: "QUIMICO", fonteGeradora: "Processos, material particulado" },
  { nome: "Fumos metálicos", tipo: "QUIMICO", fonteGeradora: "Solda, corte" },
  { nome: "Vapores de solventes", tipo: "QUIMICO", fonteGeradora: "Tintas, adesivos, limpeza" },
  { nome: "Produtos químicos / irritantes", tipo: "QUIMICO", fonteGeradora: "Manipulação de substâncias" },
  // Biológicos
  { nome: "Agentes biológicos", tipo: "BIOLOGICO", fonteGeradora: "Contato com materiais biológicos / efluentes" },
  // Ergonômicos (NR-17)
  { nome: "Postura inadequada / esforço repetitivo", tipo: "ERGONOMICO", fonteGeradora: "Posto de trabalho, ritmo" },
  { nome: "Levantamento e transporte manual de cargas", tipo: "ERGONOMICO", fonteGeradora: "Movimentação de materiais" },
  {
    nome: "Condições do posto de trabalho (mobiliário / equipamentos)",
    tipo: "ERGONOMICO",
    fonteGeradora: "Layout, mobiliário, ferramentas (NR-17)",
  },
  // Psicossociais — NR-1 1.5.3.1.4 + NR-17 (organização do trabalho)
  // Descrever fatores concretos, não só "estresse"
  {
    nome: "Sobrecarga de demandas / pressão de tempo",
    tipo: "PSICOSSOCIAL",
    fonteGeradora: "Metas, ritmo, volume de trabalho, prazos",
    orientacao:
      "NR-1/NR-17: vincular ao grupo exposto (setor/função), evidências (horas extras, absenteísmo) e medidas na organização do trabalho.",
  },
  {
    nome: "Jornada prolongada / disponibilidade fora do horário",
    tipo: "PSICOSSOCIAL",
    fonteGeradora: "Plantões, sobreaviso, trabalho remoto sem limite",
    orientacao: "Registrar padrão de jornada do grupo e medidas de controle de tempo de trabalho.",
  },
  {
    nome: "Baixa autonomia / baixa clareza de papel",
    tipo: "PSICOSSOCIAL",
    fonteGeradora: "Método de trabalho imposto, funções ambíguas",
    orientacao: "Descrever a exigência concreta e o impacto no grupo; medidas de redesenho de tarefas e comunicação.",
  },
  {
    nome: "Falta de suporte da liderança / reconhecimento",
    tipo: "PSICOSSOCIAL",
    fonteGeradora: "Gestão, feedback, critérios de avaliação",
    orientacao: "Evitar rótulo genérico; apontar situações de trabalho e canais de escuta já existentes.",
  },
  {
    nome: "Conflitos interpessoais / assédio moral ou sexual",
    tipo: "PSICOSSOCIAL",
    fonteGeradora: "Relações de trabalho, cultura organizacional",
    orientacao:
      "Tratar com confidencialidade; integrar canal de denúncias e medidas organizacionais (não só individuais).",
  },
  {
    nome: "Violência no trabalho (externa ou interna)",
    tipo: "PSICOSSOCIAL",
    fonteGeradora: "Atendimento ao público, segurança do local, relações",
    orientacao: "Avaliar exposição do grupo e protocolos de prevenção/resposta.",
  },
  {
    nome: "Insegurança no emprego / mudanças organizacionais sem suporte",
    tipo: "PSICOSSOCIAL",
    fonteGeradora: "Reestruturações, contratos precários, falta de informação",
    orientacao: "Registrar o contexto e as medidas de comunicação e suporte adotadas.",
  },
  {
    nome: "Trabalho isolado / falta de apoio social",
    tipo: "PSICOSSOCIAL",
    fonteGeradora: "Postos isolados, teletrabalho sem integração",
    orientacao: "Identificar grupos isolados e mecanismos de contato/apoio.",
  },
  {
    nome: "Exigência emocional elevada (atendimento / cuidado)",
    tipo: "PSICOSSOCIAL",
    fonteGeradora: "Contato com público, situações de sofrimento, reclamações",
    orientacao: "Associar à natureza da atividade e às pausas/rodízios possíveis (NR-17).",
  },
  // Acidentes
  { nome: "Queda de mesmo nível", tipo: "ACIDENTE", fonteGeradora: "Piso, obstáculos, desorganização" },
  { nome: "Queda de altura", tipo: "ACIDENTE", fonteGeradora: "Trabalho acima de 2 m, aberturas" },
  { nome: "Choque elétrico", tipo: "ACIDENTE", fonteGeradora: "Instalações e serviços com eletricidade" },
  { nome: "Máquinas e equipamentos (partes móveis)", tipo: "ACIDENTE", fonteGeradora: "Operação / manutenção" },
  { nome: "Veículos / empilhadeira / atropelamento", tipo: "ACIDENTE", fonteGeradora: "Circulação interna" },
  { nome: "Espaço confinado", tipo: "ACIDENTE", fonteGeradora: "Tanques, silos, fossas, tubulações" },
  { nome: "Incêndio / explosão", tipo: "ACIDENTE", fonteGeradora: "Inflamáveis, combustíveis, processos" },
];

export const RISCOS_PSICOSSOCIAIS = RISCOS_SUGERIDOS.filter((r) => r.tipo === "PSICOSSOCIAL");

export function orientacaoPsicossocialPadrao() {
  return [
    "Fatores de risco psicossociais relacionados ao trabalho (NR-1, item 1.5.3.1.4; vigência consolidada 26/05/2026).",
    "A organização considera as condições de trabalho nos termos da NR-17 (item 1.5.3.2.1), inclusive via Avaliação Ergonômica Preliminar (AEP) quando aplicável.",
    "Registrar fatores concretos por grupo de exposição (setor/função/GHE), não apenas rótulos genéricos (ex.: \"estresse\").",
    "Avaliar com critérios documentados (ex.: matriz P×S), medidas existentes e plano de ação — mesmo tratamento dos demais riscos do inventário.",
    "Ausência de fator psicossocial no inventário exige fundamentação técnica do processo de identificação (não basta omitir).",
  ].join(" ");
}
