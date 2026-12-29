import type { CharacterSheet, Ability } from "./types";
import {
  ABILITIES, SKILLS, RACES, CLASSES, BACKGROUNDS,
  PROF_BONUS, ABILITY_LABEL, CLASS_FEATURES, spellcasting,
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
  bonusExtra?: Partial<Record<Ability, number>>; // escolha do meio-elfo + aumentos por nível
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

/** Atributos com raça, sub-raça e bônus extras. */
export function atributosFinais(input: Pick<BuildInput, "racaNome" | "subracaNome" | "atributos" | "bonusExtra">): Record<Ability, number> {
  const race = RACES.find(r => r.nome === input.racaNome);
  const sub = race?.subracas?.find(s => s.nome === input.subracaNome);
  const finais = { ...input.atributos };
  for (const a of ABILITIES) {
    finais[a] += (race?.bonus[a] ?? 0) + (sub?.bonus[a] ?? 0) + (input.bonusExtra?.[a] ?? 0);
  }
  return finais;
}

/** CA com o equipamento inicial típico da classe. */
function classeArmadura(classe: string, subclasse: string | undefined, mods: Record<Ability, number>): [number, string] {
  const dex = mods.destreza;
  switch (classe) {
    case "Bárbaro": return [10 + dex + mods.constituicao, "sem armadura (DES + CON)"];
    case "Monge": return [10 + dex + mods.sabedoria, "sem armadura (DES + SAB)"];
    case "Guerreiro":
    case "Paladino": return [18, "cota de malha + escudo"];
    case "Clérigo": return [16 + Math.min(dex, 2), "cota de escamas + escudo"];
    case "Patrulheiro": return [14 + Math.min(dex, 2), "cota de escamas"];
    case "Bardo":
    case "Bruxo":
    case "Druida":
    case "Ladino": return [11 + dex, "armadura de couro"];
  }
  if (subclasse === "Linhagem Dracônica") return [13 + dex, "Resiliência Dracônica"];
  return [10 + dex, "sem armadura"];
}

export function buildCharacterSheet(input: BuildInput): CharacterSheet {
  const race = RACES.find(r => r.nome === input.racaNome)!;
  const sub = race.subracas?.find(s => s.nome === input.subracaNome);
  const cls = CLASSES.find(c => c.nome === input.classeNome)!;
  const bg = BACKGROUNDS.find(b => b.nome === input.antecedenteNome)!;
  const nivel = input.nivel;
  const prof = PROF_BONUS[nivel];

  const finais = atributosFinais(input);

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
  // Tenacidade Anã e Resiliência Dracônica: +1 PV por nível
  const pvPorNivel = (sub?.nome === "Anão da Colina" ? 1 : 0) + (input.subclasseNome === "Linhagem Dracônica" ? 1 : 0);
  const pv = cls.dadoVida + conMod + (nivel - 1) * (avg + conMod) + nivel * pvPorNivel;

  let deslocamento = sub?.deslocamento ?? race.deslocamento;
  if (cls.nome === "Bárbaro" && nivel >= 5) deslocamento += 3;
  if (cls.nome === "Monge" && nivel >= 2) deslocamento += 3 + 1.5 * Math.floor((nivel - 2) / 4);

  // Perícias: união das escolhidas + antecedente + raça
  const profPericias = new Set<string>([...input.periciasEscolhidas, ...bg.pericias, ...(race.pericias ?? [])]);

  // Salvas
  const profSalvas = new Set<Ability>(cls.salvas);

  const [ca, armadura] = classeArmadura(cls.nome, input.subclasseNome, mods);

  // Ataque padrão
  const ap = cls.ataquePadrao;
  const atkAbility = ap?.ability ?? "forca";
  const atkBonus = mods[atkAbility] + prof;
  // Truques e artes marciais escalam nos níveis 5, 11 e 17; truques não somam modificador ao dano
  const escala = [5, 11, 17].filter(n => nivel >= n).length;
  let dano = ap?.dano ?? "";
  if (ap?.nome.startsWith("Rajada Mística")) dano = escala ? `${escala + 1}x ${dano}` : dano;
  else if (ap?.nome.includes("(truque)")) dano = dano.replace("1d", `${escala + 1}d`);
  else {
    if (cls.nome === "Monge") dano = dano.replace("1d4", `1d${4 + 2 * escala}`);
    if (mods[atkAbility]) dano = dano.replace(/^\d+d\d+/, (dado) => dado + fmt(mods[atkAbility]));
  }

  // Conjuração
  let truques: string[] = [];
  const magiasPorNivel: Record<number, { nome: string; prepared?: boolean }[]> = {};
  let classeConjuradora = "";
  let atributoConjLabel = "";
  let cd = 0;
  let bonusAtaqueMagico = 0;

  const magia = spellcasting(cls, input.subclasseNome, nivel);
  if (magia) {
    const abil = magia.ability;
    classeConjuradora = cls.nome;
    atributoConjLabel = ABILITY_LABEL[abil];
    cd = 8 + prof + mods[abil];
    bonusAtaqueMagico = prof + mods[abil];

    truques = input.truques.slice(0, magia.truques);
    for (let lvl = 1; lvl <= 9; lvl++) magiasPorNivel[lvl] = [];
    for (const m of input.magiasConhecidas) {
      if (m.nivel >= 1 && m.nivel <= 9) {
        magiasPorNivel[m.nivel].push({ nome: m.nome, prepared: m.prepared });
      }
    }
  }

  const sheet: CharacterSheet = {
    nomePersonagem: input.nomePersonagem,
    nomePersonagem2: input.nomePersonagem,
    classeENivel: `${cls.nome} ${nivel}`,
    antecedente: bg.nome,
    nomeJogador: input.nomeJogador,
    raca: sub ? `${race.nome} (${sub.nome})` : race.nome,
    alinhamento: input.alinhamento,
    pontosExperiencia: nivel === 1 ? 0 : undefined,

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
    deslocamento: `${String(deslocamento).replace(".", ",")}m`,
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
    ataquesConjuracaoExtra: `CA ${ca}: ${armadura}`,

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
      `Classe (${cls.nome}): ${CLASS_FEATURES[cls.nome].filter(([n]) => n <= nivel).map(([, nome]) => nome).join("; ")}`,
      input.subclasseNome ? `Subclasse: ${input.subclasseNome}` : "",
    ].filter(Boolean).join("\n"),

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
    cdEvitarMagias: magia ? cd : undefined,
    modificadorAtaqueMagico: magia ? fmt(bonusAtaqueMagico) : undefined,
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
    (sheet as Record<string, unknown>)[`magia${i}TotalEspacos`] = magia?.espacos[i - 1];
    (sheet as Record<string, unknown>)[`magia${i}Lista`] = magiasPorNivel[i] || [];
  }

  return sheet;
}
