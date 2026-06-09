import type { CharacterSheet, Ability } from "./types";
import {
  ABILITIES, SKILLS, RACES, CLASSES, BACKGROUNDS,
  PROF_BONUS, FULL_CASTER_SLOTS, HALF_CASTER_SLOTS, WARLOCK_SLOTS,
  CANTRIPS_KNOWN,
} from "./data";

export interface BuildInput {
  nomePersonagem: string;
  nomeJogador?: string;
  alinhamento: string;
  nivel: number;
  racaNome: string;
  subracaNome?: string;
  classeNome: string;
  subclasseNome?: string;
  antecedenteNome: string;
  atributos: Record<Ability, number>; // valores brutos antes do bônus racial
  periciasEscolhidas: string[]; // chaves de skills, da classe
  truques: string[];
  magiasConhecidas: { nome: string; nivel: number; prepared?: boolean }[];
  idade?: string;
  altura?: string;
  peso?: string;
  corOlhos?: string;
  corPele?: string;
  corCabelo?: string;
  aparencia?: string;
  historia?: string;
  tracosPersonalidade?: string;
  ideais?: string;
  vinculos?: string;
  fraquezas?: string;
}

const mod = (v: number) => Math.floor((v - 10) / 2);
const fmt = (n: number) => (n >= 0 ? `+${n}` : `${n}`);

export function buildCharacterSheet(input: BuildInput): CharacterSheet {
  const race = RACES.find(r => r.nome === input.racaNome)!;
  const sub = race.subracas?.find(s => s.nome === input.subracaNome);
  const cls = CLASSES.find(c => c.nome === input.classeNome)!;
  const bg = BACKGROUNDS.find(b => b.nome === input.antecedenteNome)!;
  const nivel = input.nivel;
  const prof = PROF_BONUS[nivel];

  // Atributos finais (raça + subraça)
  const finais: Record<Ability, number> = { ...input.atributos };
  for (const a of ABILITIES) {
    finais[a] += race.bonus[a] || 0;
    if (sub) finais[a] += sub.bonus[a] || 0;
  }

  const mods: Record<Ability, number> = {
    forca: mod(finais.forca),
    destreza: mod(finais.destreza),
    constituicao: mod(finais.constituicao),
    inteligencia: mod(finais.inteligencia),
    sabedoria: mod(finais.sabedoria),
    carisma: mod(finais.carisma),
  };

  // PV: max no nível 1 + média (dado/2 + 1) a cada nível extra, + mod CON por nível
  const conMod = mods.constituicao;
  const avg = cls.dadoVida / 2 + 1;
  const pv = cls.dadoVida + conMod + Math.floor((nivel - 1) * (avg + conMod));

  // Perícias: união das escolhidas + antecedente
  const profPericias = new Set<string>([...input.periciasEscolhidas, ...bg.pericias]);

  // Salvas
  const profSalvas = new Set<Ability>(cls.salvas);

  // CA: sem armadura = 10 + DEX. Bárbaro = 10 + DEX + CON. Monge = 10 + DEX + SAB.
  let ca = 10 + mods.destreza;
  if (cls.nome === "Bárbaro") ca = 10 + mods.destreza + mods.constituicao;
  if (cls.nome === "Monge") ca = 10 + mods.destreza + mods.sabedoria;
  // Classes com armadura média/pesada equipam (assumimos cota de malha pra paladino/guerreiro/clérigo)
  if (["Guerreiro", "Paladino"].includes(cls.nome)) ca = 16 + 2; // cota de malha + escudo
  if (cls.nome === "Clérigo") ca = 14 + Math.min(mods.destreza, 2) + 2; // escamada + escudo
  if (cls.nome === "Patrulheiro") ca = 14 + Math.min(mods.destreza, 2); // escamada

  // Ataque padrão
  const ap = cls.ataquePadrao;
  const atkAbility = ap?.ability ?? "forca";
  const atkBonus = mods[atkAbility] + prof;
  const dmgBonus = mods[atkAbility];
  const dano = ap ? `${ap.dano.replace(/^(\dd\d+)/, (m) => `${m}${dmgBonus >= 0 ? "+" : ""}${dmgBonus !== 0 ? dmgBonus : ""}`)}` : "";

  // Conjuração
  let truques: string[] = [];
  const magiasPorNivel: Record<number, { nome: string; prepared?: boolean }[]> = {};
  let classeConjuradora = "";
  let atributoConjLabel = "";
  let cd = 0;
  let bonusAtaqueMagico = 0;

  if (cls.caster !== "none" && cls.atributoConjuracao) {
    const abil = cls.atributoConjuracao;
    classeConjuradora = cls.nome;
    atributoConjLabel = abil;
    cd = 8 + prof + mods[abil];
    bonusAtaqueMagico = prof + mods[abil];

    truques = input.truques.slice(0, CANTRIPS_KNOWN[cls.nome]?.[nivel] ?? 8);
    for (let lvl = 1; lvl <= 9; lvl++) magiasPorNivel[lvl] = [];
    for (const m of input.magiasConhecidas) {
      if (m.nivel >= 1 && m.nivel <= 9) {
        magiasPorNivel[m.nivel].push({ nome: m.nome, prepared: m.prepared });
      }
    }
  }

  // Espaços de magia
  const espacos: Record<number, { total: number; usados: number }> = {};
  for (let i = 1; i <= 9; i++) espacos[i] = { total: 0, usados: 0 };

  if (cls.caster === "full") {
    const row = FULL_CASTER_SLOTS[nivel] || [];
    row.forEach((q, idx) => { espacos[idx + 1] = { total: q, usados: 0 }; });
  } else if (cls.caster === "half") {
    const row = HALF_CASTER_SLOTS[nivel] || [];
    row.forEach((q, idx) => { espacos[idx + 1] = { total: q, usados: 0 }; });
  } else if (cls.caster === "warlock") {
    const w = WARLOCK_SLOTS[nivel];
    if (w.nivelEspaco > 0) espacos[w.nivelEspaco] = { total: w.quantidade, usados: 0 };
  }

  const sheet: CharacterSheet = {
    nomePersonagem: input.nomePersonagem,
    nomePersonagem2: input.nomePersonagem,
    classeENivel: `${cls.nome} ${nivel}`,
    antecedente: bg.nome,
    nomeJogador: input.nomeJogador,
    raca: sub ? `${race.nome} (${sub.nome})` : race.nome,
    alinhamento: input.alinhamento,
    pontosExperiencia: 0,

    forca: finais.forca, forcaMod: fmt(mods.forca),
    destreza: finais.destreza, destrezaMod: fmt(mods.destreza),
    constituicao: finais.constituicao, constituicaoMod: fmt(mods.constituicao),
    inteligencia: finais.inteligencia, inteligenciaMod: fmt(mods.inteligencia),
    sabedoria: finais.sabedoria, sabedoriaMod: fmt(mods.sabedoria),
    carisma: finais.carisma, carismaMod: fmt(mods.carisma),

    inspiracao: 0,
    bonusProficiencia: fmt(prof),
    classeArmadura: ca,
    iniciativa: fmt(mods.destreza),
    deslocamento: `${race.deslocamento}m`,
    pontosVidaMaximos: pv,
    pontosVidaAtuais: pv,
    pontosVidaTemporarios: 0,
    totalDados: nivel,
    dadoVida: `${nivel}d${cls.dadoVida}`,
    salvaguardaMorteSucessos: 0,
    salvaguardaMorteFalhas: 0,

    sabedoriaPassiva: 10 + mods.sabedoria + (profPericias.has("Percepcao") ? prof : 0),

    ataque1Nome: ap?.nome,
    ataque1Bonus: ap ? fmt(atkBonus) : undefined,
    ataque1DanoTipo: dano,

    moedaPC: 0, moedaPP: 0, moedaPE: 0,
    moedaPO: bg.moedas.po, moedaPL: 0,

    outrosProficienciasIdiomas: [
      `Idiomas: ${race.idiomas.join(", ")}`,
      `Antecedente: ${bg.idiomasOuFerramentas}`,
      `Armaduras: ${cls.armaduras.join(", ") || "nenhuma"}`,
      `Armas: ${cls.armas.join(", ")}`,
      cls.ferramentas ? `Ferramentas: ${cls.ferramentas.join(", ")}` : "",
    ].filter(Boolean).join("\n"),

    equipamento: [
      `Inicial (classe): ${cls.equipamento}`,
      `Antecedente (${bg.nome}): ${bg.equipamento}`,
      `Moedas iniciais: ${bg.moedas.po} po`,
    ].join("\n"),

    caracteristicasTalentos: [
      `Raça (${race.nome}): ${race.tracos.join("; ")}`,
      sub ? `Subraça (${sub.nome}): ${sub.tracos.join("; ")}` : "",
      `Antecedente (${bg.nome}): ${bg.caracteristica}`,
      input.subclasseNome ? `Subclasse: ${input.subclasseNome}` : "",
    ].filter(Boolean).join("\n"),
    caracteristicasTalentos2: undefined,

    tracosPersonalidade: input.tracosPersonalidade,
    ideais: input.ideais,
    vinculos: input.vinculos,
    fraquezas: input.fraquezas,

    idade: input.idade,
    altura: input.altura,
    peso: input.peso,
    corOlhos: input.corOlhos,
    corPele: input.corPele,
    corCabelo: input.corCabelo,
    aparenciaPersonagem: input.aparencia,
    historiaPersonagem: input.historia,

    classeConjuradora,
    atributoConjuracao: atributoConjLabel,
    cdEvitarMagias: cd || undefined,
    modificadorAtaqueMagico: bonusAtaqueMagico ? fmt(bonusAtaqueMagico) : undefined,
    truques,
  };

  // Salvas
  for (const a of ABILITIES) {
    const isProf = profSalvas.has(a);
    const value = mods[a] + (isProf ? prof : 0);
    const cap = a[0].toUpperCase() + a.slice(1);
    (sheet as Record<string, unknown>)[`salv${cap}`] = fmt(value);
    (sheet as Record<string, unknown>)[`profSalv${cap}`] = isProf;
  }

  // Perícias
  for (const s of SKILLS) {
    const isProf = profPericias.has(s.key);
    const value = mods[s.ability] + (isProf ? prof : 0);
    (sheet as Record<string, unknown>)[`per${s.key}`] = fmt(value);
    (sheet as Record<string, unknown>)[`prof${s.key}`] = isProf;
  }

  // Magias por nível
  for (let i = 1; i <= 9; i++) {
    const e = espacos[i];
    (sheet as Record<string, unknown>)[`magia${i}TotalEspacos`] = e.total;
    (sheet as Record<string, unknown>)[`magia${i}EspacosUsados`] = 0;
    (sheet as Record<string, unknown>)[`magia${i}Lista`] = magiasPorNivel[i] || [];
  }

  return sheet;
}
