/**
 * Montagem de textos do PGR alinhados à NR-1 (GRO/PGR) — MTE.
 * Conteúdo mínimo do inventário: 1.5.7.3.2
 * Fatores psicossociais: 1.5.3.1.4 + NR-17 (1.5.3.2.1)
 * Agentes físicos, químicos e biológicos: NR-9 (avaliação e controle de exposições)
 */

export type EmpresaPGRSnapshot = {
  razaoSocial: string;
  nomeFantasia?: string | null;
  cnpj?: string | null;
  cnae?: string | null;
  grauRisco?: number | null;
  numeroFuncionarios?: number | null;
  endereco?: string | null;
  cidade?: string | null;
  uf?: string | null;
  setores: {
    nome: string;
    descricao?: string | null;
    nColaboradores: number;
    funcoes: string[];
    ghes: { nome: string; descricao?: string | null }[];
  }[];
};

export function labelGrauRisco(gr?: number | null) {
  if (gr == null) return "não informado";
  const map: Record<number, string> = {
    1: "1 — atividades com menor potencial de risco (NR-4)",
    2: "2 — potencial intermediário (NR-4)",
    3: "3 — potencial elevado (NR-4)",
    4: "4 — potencial máximo (NR-4)",
  };
  return map[gr] || String(gr);
}

/** Caracterização dos processos e ambientes (inventário NR-1) */
export function montarCaracterizacaoProcessos(emp: EmpresaPGRSnapshot): string {
  const linhas: string[] = [];

  linhas.push("1. IDENTIFICAÇÃO DA ORGANIZAÇÃO");
  linhas.push(`Razão social: ${emp.razaoSocial}`);
  if (emp.nomeFantasia) linhas.push(`Nome fantasia: ${emp.nomeFantasia}`);
  if (emp.cnpj) linhas.push(`CNPJ: ${emp.cnpj}`);
  if (emp.cnae) linhas.push(`CNAE: ${emp.cnae}`);
  linhas.push(`Grau de risco (NR-4): ${labelGrauRisco(emp.grauRisco)}`);
  if (emp.numeroFuncionarios != null) {
    linhas.push(`Nº de trabalhadores informado: ${emp.numeroFuncionarios}`);
  }
  const end = [emp.endereco, emp.cidade, emp.uf].filter(Boolean).join(", ");
  if (end) linhas.push(`Endereço / estabelecimento: ${end}`);

  linhas.push("");
  linhas.push("2. PROCESSOS, SETORES E AMBIENTES DE TRABALHO");
  if (!emp.setores.length) {
    linhas.push(
      "Nenhum setor cadastrado ainda. Cadastre setores, funções e GHEs na empresa para enriquecer o inventário."
    );
  } else {
    for (const s of emp.setores) {
      linhas.push(`• Setor: ${s.nome}${s.descricao ? ` — ${s.descricao}` : ""}`);
      linhas.push(`  Colaboradores ativos no setor: ${s.nColaboradores}`);
      if (s.funcoes.length) {
        linhas.push(`  Funções: ${s.funcoes.join("; ")}`);
      } else {
        linhas.push("  Funções: não cadastradas");
      }
      if (s.ghes.length) {
        linhas.push(
          `  GHE (Grupos Homogêneos de Exposição): ${s.ghes
            .map((g) => (g.descricao ? `${g.nome} (${g.descricao})` : g.nome))
            .join("; ")}`
        );
      } else {
        linhas.push("  GHE: não cadastrado neste setor");
      }
    }
  }

  linhas.push("");
  linhas.push("3. OBSERVAÇÃO");
  linhas.push(
    "A caracterização acima consolida dados cadastrais da empresa, setores, funções e GHEs para o inventário de riscos ocupacionais do PGR (NR-1, itens 1.5.7.1 e 1.5.7.3). Agentes físicos, químicos e biológicos são tratados em integração com a NR-9. Deve ser revisada sempre que houver mudança de processo, layout ou quadro de pessoal."
  );

  return linhas.join("\n");
}

export function metodologiaAvaliacaoPadraoNR1(): string {
  return [
    "Metodologia alinhada ao Gerenciamento de Riscos Ocupacionais (GRO) da NR-1, com integração da NR-9 para agentes físicos, químicos e biológicos:",
    "",
    "1) BASE NORMATIVA",
    "• NR-1 — estrutura do PGR: inventário de riscos ocupacionais e plano de ação (itens 1.5.7.1 e 1.5.7.3);",
    "• NR-9 — avaliação e controle das exposições ocupacionais a agentes físicos, químicos e biológicos (complementa o inventário e as medidas de controle desses agentes);",
    "• NR-17 — condições e organização do trabalho, inclusive fatores psicossociais (NR-1, 1.5.3.2.1);",
    "• NR-4 — grau de risco da atividade econômica.",
    "",
    "2) IDENTIFICAÇÃO DE PERIGOS E FATORES DE RISCO (NR-1)",
    "• Físicos, químicos e biológicos (com critérios da NR-9);",
    "• De acidentes;",
    "• Ergonômicos, incluindo fatores de risco psicossociais relacionados ao trabalho (NR-1, 1.5.3.1.4).",
    "",
    "3) AVALIAÇÃO (matriz qualitativa P × S)",
    "• Probabilidade (1 a 5) e severidade (1 a 5); nível de risco = P × S;",
    "  – Baixo: ≤ 4; Médio: ≤ 9; Alto: ≤ 16; Muito alto: > 16;",
    "• Quando a NR-9 ou norma específica exigir, complementa-se com avaliação quantitativa (ex.: ruído, agentes químicos) e comparação com limites de exposição ocupacional aplicáveis.",
    "",
    "4) CONTROLE E PLANO DE AÇÃO",
    "• Medidas de prevenção existentes e novas medidas segundo hierarquia de controles;",
    "• Para agentes da NR-9: priorizar eliminação/substituição, controles de engenharia, medidas administrativas e, por último, EPI;",
    "• Fatores psicossociais: descrição concreta por grupo de exposição e medidas organizacionais (NR-17).",
    "",
    "5) REVISÃO",
    "• Conforme NR-1 (em regra a cada 2 anos, ou antes em caso de mudanças, acidentes ou ineficácia das medidas).",
  ].join("\n");
}

/** Texto padrão de integração NR-9 no corpo do PGR */
export function textoIntegracaoNR9(): string {
  return [
    "INTEGRAÇÃO COM A NR-9 (MTE) — Avaliação e controle das exposições ocupacionais a agentes físicos, químicos e biológicos",
    "",
    "O presente PGR, elaborado no âmbito da NR-1 (GRO), incorpora as disposições da NR-9 relativamente aos agentes físicos, químicos e biológicos identificados no inventário de riscos ocupacionais.",
    "",
    "Para esses agentes, a organização:",
    "• identifica fontes geradoras, trajetórias e possíveis vias de exposição;",
    "• caracteriza os grupos de trabalhadores expostos (setor, função e, quando aplicável, GHE);",
    "• avalia a exposição de forma qualitativa (matriz P × S) e, quando necessário ou exigido, de forma quantitativa, com base em critérios técnicos e limites de exposição ocupacional aplicáveis;",
    "• define e implementa medidas de prevenção e controle, observando a hierarquia de controles;",
    "• registra as medidas existentes e as ações no plano de ação do PGR;",
    "• revisa as avaliações quando houver alteração de processo, novos agentes, resultados de monitoramentos ou indícios de ineficácia das medidas.",
    "",
    "Os demais fatores de risco (acidentes, ergonômicos e psicossociais) permanecem tratados conforme a NR-1 e normas específicas (em especial a NR-17), com o mesmo rigor de inventário e plano de ação.",
  ].join("\n");
}
