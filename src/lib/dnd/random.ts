import {
  ABILITIES, ALIGNMENTS, BACKGROUNDS, CLASSES, RACES, SKILLS, STANDARD_ARRAY, asiPoints, spellcasting,
} from "./data";
import { EMPTY_DRAFT, deriveDraft, type Draft } from "./draft";
import { sugerirMagias } from "./presets";
import type { Ability } from "./types";

const NOMES: Record<string, string[]> = {
  Humano: ["Alana", "Bento", "Cássia", "Dário", "Helena", "Ivo", "Lívia", "Marcel", "Rurik", "Soraia"],
  Elfo: ["Aelar", "Caelynn", "Elandra", "Faelar", "Ilyana", "Lirael", "Naeris", "Sylvar", "Thalion", "Vaeril"],
  "Anão": ["Balgrim", "Brunna", "Dorrik", "Edda", "Gundra", "Hilda", "Korgan", "Thordek", "Ulfgar", "Vigdis"],
  Halfling: ["Amélia", "Beto", "Corina", "Fino", "Jonas", "Lila", "Milo", "Nina", "Pipo", "Rosa"],
  Draconato: ["Arkhan", "Belzara", "Drakkar", "Ishara", "Kriv", "Mazra", "Razhan", "Sorath", "Vyrash", "Zethara"],
  Gnomo: ["Bimba", "Dimble", "Fonkin", "Gimbo", "Lorila", "Nissa", "Pock", "Tilda", "Wrenna", "Zook"],
  "Meio-Elfo": ["Adriel", "Briana", "Corin", "Elara", "Kaelis", "Liana", "Mirella", "Orin", "Selene", "Taren"],
  "Meio-Orc": ["Brakka", "Dorga", "Grom", "Holga", "Krusk", "Murga", "Ront", "Shara", "Thokk", "Varga"],
  Tiefling: ["Akmena", "Brasa", "Damakos", "Esperança", "Kairon", "Lerissa", "Morthos", "Nemeia", "Rúbia", "Zarek"],
};
const SOBRENOMES = [
  "Brisaclara", "Corvonegro", "Folhaverde", "Lobocinza", "Machadorrubro", "Montefrio", "Pedraforte", "Rioprata",
  "Salgueiro", "Sombralonga", "Valerubro", "Ventobravo",
];

// [idade mín., máx., altura mín., máx. (cm), peso mín., máx. (kg)]
const CORPO: Record<string, [number, number, number, number, number, number]> = {
  Humano: [18, 50, 155, 190, 55, 95],
  Elfo: [100, 350, 150, 185, 45, 75],
  "Anão": [50, 200, 120, 150, 60, 85],
  Halfling: [20, 80, 80, 100, 16, 20],
  Draconato: [15, 50, 185, 210, 100, 140],
  Gnomo: [40, 250, 90, 115, 17, 20],
  "Meio-Elfo": [20, 100, 155, 185, 50, 85],
  "Meio-Orc": [14, 45, 175, 200, 75, 115],
  Tiefling: [18, 55, 155, 190, 55, 95],
};
const PELE: Record<string, string[]> = {
  Draconato: ["Escamas de bronze", "Escamas vermelhas", "Escamas azuis", "Escamas prateadas"],
  "Meio-Orc": ["Cinzenta", "Esverdeada"],
  Tiefling: ["Avermelhada", "Arroxeada", "Bronzeada"],
};
const PELE_COMUM = ["Clara", "Morena", "Negra", "Bronzeada"];
const OLHOS = ["Castanhos", "Verdes", "Azuis", "Cinzentos", "Âmbar"];
const CABELOS = ["Preto", "Castanho", "Ruivo", "Loiro", "Grisalho"];

const PERSONALIDADE = [
  "Faço piada nas piores horas.", "Falo pouco e observo tudo.", "Nunca recuso um desafio.",
  "Trato qualquer estranho como velho amigo.", "Planejo três saídas antes de entrar em um lugar.",
  "Coleciono histórias de todo mundo que conheço.",
];
const IDEAIS = [
  "Liberdade: ninguém deve viver acorrentado.", "Conhecimento: todo segredo merece ser descoberto.",
  "Lealdade: não abandono quem luta ao meu lado.", "Justiça: os poderosos também devem responder pelo que fazem.",
  "Glória: meu nome será lembrado.", "Compaixão: ajudo quem precisa, sem cobrar nada.",
];
const VINCULOS = [
  "Procuro alguém da minha família que desapareceu.", "Devo a vida a quem me ensinou tudo o que sei.",
  "Carrego um objeto antigo que não sei para que serve.", "Prometi proteger o lugar onde cresci.",
  "Alguém destruiu meu lar, e eu sei o nome.", "Tenho uma dívida que dinheiro nenhum paga.",
];
const FRAQUEZAS = [
  "Não resisto a um tesouro brilhante.", "Guardo rancor por tempo demais.", "Confio rápido demais nas pessoas.",
  "Tenho pavor de lugares fechados.", "Não sei admitir que errei.", "Minto mesmo quando não preciso.",
];
const APARENCIAS = [
  "Uma cicatriz fina atravessa a sobrancelha.", "Usa uma capa gasta, cheia de remendos coloridos.",
  "Traz sempre um amuleto de madeira no pescoço.", "Tem postura firme e olhar atento.",
  "Anda com as botas sujas de lama e um sorriso no rosto.",
];
const HISTORIAS = [
  "Deixou tudo para trás depois de uma noite que prefere não contar. Desde então, segue de cidade em cidade em busca de respostas.",
  "Recebeu uma carta sem remetente com um mapa incompleto. A curiosidade falou mais alto que o medo.",
  "Sobreviveu a um ataque que ninguém mais viu e decidiu nunca mais ficar sem saber se defender.",
  "Aceitou um trabalho simples que deu muito errado. Agora precisa consertar o estrago e limpar o próprio nome.",
];

const inteiro = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
const sorteia = <T,>(lista: readonly T[]): T => lista[Math.floor(Math.random() * lista.length)];
function embaralha<T>(lista: readonly T[]): T[] {
  const r = [...lista];
  for (let i = r.length - 1; i > 0; i--) {
    const j = inteiro(0, i);
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Ficha completa e válida no nível pedido, já posicionada no último passo. */
export function personagemAleatorio(nivel: number, nomeJogador = ""): Draft {
  const race = sorteia(RACES);
  const cls = sorteia(CLASSES);
  const bg = sorteia(BACKGROUNDS);
  const subclasseNome = nivel >= cls.subclasse.nivel ? sorteia(cls.subclasse.opcoes) : undefined;
  const magia = spellcasting(cls, subclasseNome, nivel);

  // do atributo mais importante para o menos: principal, conjuração, Constituição e o resto
  const ordem = [...new Set<Ability>([
    ...cls.atributoPrincipal, ...(magia ? [magia.ability] : []), "constituicao", ...embaralha(ABILITIES),
  ])];
  const meioElfo = race.nome === "Meio-Elfo";

  const fixas = [...bg.pericias, ...(race.pericias ?? [])];
  const periciasEscolhidas = embaralha(cls.pericias.opcoes.filter((k) => !fixas.includes(k))).slice(0, cls.pericias.escolher);
  const periciasRaca = meioElfo
    ? embaralha(SKILLS.map((s) => s.key).filter((k) => !fixas.includes(k) && !periciasEscolhidas.includes(k))).slice(0, 2)
    : [];

  const [idadeMin, idadeMax, alturaMin, alturaMax, pesoMin, pesoMax] = CORPO[race.nome];
  const draft: Draft = {
    ...EMPTY_DRAFT,
    nivel,
    nomeJogador,
    nomePersonagem: `${sorteia(NOMES[race.nome])} ${sorteia(SOBRENOMES)}`,
    alinhamento: sorteia(ALIGNMENTS),
    racaNome: race.nome,
    subracaNome: race.subracas && sorteia(race.subracas).nome,
    classeNome: cls.nome,
    subclasseNome,
    antecedenteNome: bg.nome,
    method: "array",
    arrayAssign: Object.fromEntries(ordem.map((a, i) => [a, STANDARD_ARRAY[i]])),
    bonusRaca: meioElfo ? ordem.filter((a) => a !== "carisma").slice(0, 2) : [],
    periciasEscolhidas,
    periciasRaca,
    idade: `${inteiro(idadeMin, idadeMax)} anos`,
    altura: `${(inteiro(alturaMin, alturaMax) / 100).toFixed(2).replace(".", ",")} m`,
    peso: `${inteiro(pesoMin, pesoMax)} kg`,
    corOlhos: sorteia(OLHOS),
    corPele: sorteia(PELE[race.nome] ?? PELE_COMUM),
    corCabelo: race.nome === "Draconato" ? "Sem cabelo" : sorteia(CABELOS),
    tracosPersonalidade: sorteia(PERSONALIDADE),
    ideais: sorteia(IDEAIS),
    vinculos: sorteia(VINCULOS),
    fraquezas: sorteia(FRAQUEZAS),
    aparencia: sorteia(APARENCIAS),
    historia: sorteia(HISTORIAS),
  };

  // aumentos por nível: um atributo de cada vez até 20, na ordem de importância
  const finais = deriveDraft(draft).finais;
  let pontos = asiPoints(cls.nome, nivel);
  const asi: Draft["asi"] = {};
  for (const a of ordem) {
    const usados = Math.min(pontos, 20 - finais[a]);
    if (usados > 0) asi[a] = usados;
    pontos -= Math.max(0, usados);
  }
  draft.asi = asi;

  const p = deriveDraft(draft);
  if (magia) {
    const mod = Math.floor((p.finais[magia.ability] - 10) / 2);
    Object.assign(draft, sugerirMagias(cls, subclasseNome, nivel, mod, { truques: [], magias: [] }));
  }
  draft.step = p.steps.length - 1;
  return draft;
}
