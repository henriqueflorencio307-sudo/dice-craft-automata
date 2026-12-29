import type { Ability } from "./types";
import {
  ABILITIES, ALIGNMENTS, BACKGROUNDS, CLASSES, POINT_BUY_COST, RACES,
  asiPoints, spellcasting,
} from "./data";
import { atributosFinais, type BuildInput } from "./builder";

export type Method = "array" | "pointbuy" | "roll";

/** Tudo que o usuário preencheu no assistente. É o que vai para o localStorage. */
export interface Draft extends Omit<BuildInput, "bonusExtra"> {
  step: number;
  method: Method;
  arrayAssign: Partial<Record<Ability, number>>;
  bonusRaca: Ability[]; // +1 em dois atributos do meio-elfo
  asi: Partial<Record<Ability, number>>; // aumentos por nível
  periciasRaca: string[]; // duas perícias do meio-elfo
}

export const ATRIBUTOS_INICIAIS: Record<Ability, number> = {
  forca: 8, destreza: 8, constituicao: 8, inteligencia: 8, sabedoria: 8, carisma: 8,
};

export const EMPTY_DRAFT: Draft = {
  step: 0,
  nomePersonagem: "", nomeJogador: "", alinhamento: ALIGNMENTS[4], nivel: 1,
  racaNome: "", classeNome: "", antecedenteNome: "",
  method: "array", arrayAssign: {}, atributos: ATRIBUTOS_INICIAIS, bonusRaca: [], asi: {},
  periciasEscolhidas: [], periciasRaca: [], truques: [], magiasConhecidas: [],
};

const soma = (r: Partial<Record<Ability, number>>) => Object.values(r).reduce((a, b) => a + b, 0);

/**
 * Deriva do rascunho o personagem efetivo e o que falta em cada passo.
 * Escolhas que deixaram de valer (nível reduzido, antecedente trocado) são descartadas aqui.
 */
export function deriveDraft(d: Draft) {
  const race = RACES.find((r) => r.nome === d.racaNome);
  const sub = race?.subracas?.find((s) => s.nome === d.subracaNome);
  const cls = CLASSES.find((c) => c.nome === d.classeNome);
  const bg = BACKGROUNDS.find((b) => b.nome === d.antecedenteNome);
  const meioElfo = race?.nome === "Meio-Elfo";
  const subclasseNome = cls && d.nivel >= cls.subclasse.nivel ? d.subclasseNome : undefined;
  const magia = cls ? spellcasting(cls, subclasseNome, d.nivel) : null;

  const periciasFixas = [...new Set([...(bg?.pericias ?? []), ...(race?.pericias ?? [])])];
  const periciasClasse = d.periciasEscolhidas.filter((p) => !periciasFixas.includes(p));
  const periciasRaca = meioElfo
    ? d.periciasRaca.filter((p) => !periciasFixas.includes(p) && !periciasClasse.includes(p))
    : [];

  const atributos = d.method === "array" ? { ...ATRIBUTOS_INICIAIS, ...d.arrayAssign } : d.atributos;
  const bonusExtra: Partial<Record<Ability, number>> = { ...d.asi };
  if (meioElfo) for (const a of d.bonusRaca) bonusExtra[a] = (bonusExtra[a] ?? 0) + 1;

  const input: BuildInput = {
    ...d,
    subracaNome: sub?.nome,
    subclasseNome,
    atributos,
    bonusExtra,
    periciasEscolhidas: [...periciasClasse, ...periciasRaca],
    truques: d.truques.slice(0, magia?.truques ?? 0),
    magiasConhecidas: d.magiasConhecidas.filter((m) => m.nivel <= (magia?.maxNivel ?? 0)),
  };
  const finais = atributosFinais(input);

  const pontosCompra = 27 - ABILITIES.reduce((s, a) => s + (POINT_BUY_COST[d.atributos[a]] ?? 99), 0);
  const pontosAsi = asiPoints(d.classeNome, d.nivel) - soma(d.asi);

  const faltaAtributos = () => {
    if (d.method === "array" && ABILITIES.some((a) => !d.arrayAssign[a])) return "Distribua os seis valores entre os atributos.";
    if (d.method === "pointbuy" && pontosCompra < 0) return `Você gastou ${-pontosCompra} ponto(s) a mais.`;
    if (d.method === "roll" && ABILITIES.some((a) => d.atributos[a] < 3 || d.atributos[a] > 18)) return "Cada valor rolado deve ficar entre 3 e 18.";
    if (meioElfo && d.bonusRaca.length < 2) return "Escolha os dois atributos com +1 do meio-elfo.";
    if (pontosAsi < 0) return `Remova ${-pontosAsi} ponto(s) de aumento por nível.`;
    if (ABILITIES.some((a) => finais[a] > 20)) return "Nenhum atributo pode passar de 20.";
    return "";
  };
  const faltaPericias = () => {
    const n = (cls?.pericias.escolher ?? 0) - periciasClasse.length;
    if (n > 0) return `Escolha mais ${n} perícia(s) da classe.`;
    if (meioElfo && periciasRaca.length < 2) return `Escolha mais ${2 - periciasRaca.length} perícia(s) do meio-elfo.`;
    return "";
  };

  // falta = motivo para não avançar; vazio quando o passo está completo
  const steps = [
    { id: "identidade", label: "Identidade", falta: d.nomePersonagem.trim() ? "" : "Dê um nome ao personagem." },
    { id: "raca", label: "Raça", falta: !race ? "Escolha uma raça." : race.subracas && !sub ? "Escolha uma sub-raça." : "" },
    { id: "classe", label: "Classe", falta: !cls ? "Escolha uma classe." : d.nivel >= cls.subclasse.nivel && !subclasseNome ? "Escolha uma subclasse." : "" },
    { id: "antecedente", label: "Antecedente", falta: bg ? "" : "Escolha um antecedente." },
    { id: "atributos", label: "Atributos", falta: faltaAtributos() },
    { id: "pericias", label: "Perícias", falta: faltaPericias() },
    ...(magia ? [{ id: "magias", label: "Magias", falta: "" }] : []),
    { id: "final", label: "Detalhes", falta: "" },
  ];
  const incompleto = steps.findIndex((s) => s.falta);
  const alcancavel = incompleto === -1 ? steps.length - 1 : incompleto;

  return {
    race, sub, cls, bg, meioElfo, magia, input, finais, steps, alcancavel,
    periciasFixas, periciasClasse, periciasRaca, pontosCompra, pontosAsi,
    step: Math.min(d.step, alcancavel),
    completo: incompleto === -1,
  };
}
