/**
 * Mapeamento completo dos campos da ficha D&D 5e (PT-BR)
 *
 * PÁGINA 1 — Ficha Principal
 *   Atributos, perícias, salvaguardas, combate, ataques, traços, equipamento
 *
 * PÁGINA 2 — Backstory
 *   Aparência, história, aliados, tesouros
 *
 * PÁGINA 3 — Magias
 *   Classe conjuradora, truques, magias por nível
 *
 * Convenção:
 *   "Campo de TextoN"  → campo de texto
 *   "Caixa de SeleçãoN" → checkbox (proficiência/prepared)
 */

// ─── TIPOS ────────────────────────────────────────────────────────────────────

export interface CharacterSheet {
  // ── PÁGINA 1: Identidade ──────────────────────────────────────────────────
  nomePersonagem?: string;
  classeENivel?: string;
  antecedente?: string;
  nomeJogador?: string;
  raca?: string;
  alinhamento?: string;
  pontosExperiencia?: string | number;

  // ── PÁGINA 1: Atributos (valor + modificador) ─────────────────────────────
  forca?: string | number;
  forcaMod?: string | number;
  destreza?: string | number;
  destrezaMod?: string | number;
  constituicao?: string | number;
  constituicaoMod?: string | number;
  inteligencia?: string | number;
  inteligenciaMod?: string | number;
  sabedoria?: string | number;
  sabedoriaMod?: string | number;
  carisma?: string | number;
  carismaMod?: string | number;

  // ── PÁGINA 1: Combate ─────────────────────────────────────────────────────
  inspiracao?: string | number;
  bonusProficiencia?: string | number;
  classeArmadura?: string | number;
  iniciativa?: string | number;
  deslocamento?: string | number;
  pontosVidaMaximos?: string | number;
  pontosVidaAtuais?: string | number;
  pontosVidaTemporarios?: string | number;
  totalDados?: string | number;
  dadoVida?: string; // ex: "1d10"
  salvaguardaMorteSucessos?: number; // 0-3
  salvaguardaMorteFalhas?: number;   // 0-3

  // ── PÁGINA 1: Salvaguardas (modificadores) ────────────────────────────────
  salvForca?: string | number;
  salvDestreza?: string | number;
  salvConstituicao?: string | number;
  salvInteligencia?: string | number;
  salvSabedoria?: string | number;
  salvCarisma?: string | number;

  // ── PÁGINA 1: Salvaguardas — proficiência (checkboxes) ───────────────────
  profSalvForca?: boolean;
  profSalvDestreza?: boolean;
  profSalvConstituicao?: boolean;
  profSalvInteligencia?: boolean;
  profSalvSabedoria?: boolean;
  profSalvCarisma?: boolean;

  // ── PÁGINA 1: Perícias (modificadores) ───────────────────────────────────
  perAcrobacia?: string | number;
  perArcanismo?: string | number;
  perAtletismo?: string | number;
  perAtuacao?: string | number;
  perEnganacao?: string | number;
  perFurtividade?: string | number;
  perHistoria?: string | number;
  perIntimidacao?: string | number;
  perIntuicao?: string | number;
  perInvestigacao?: string | number;
  perLidarAnimais?: string | number;
  perMedicina?: string | number;
  perNatureza?: string | number;
  perPercepcao?: string | number;
  perPersuasao?: string | number;
  perPrestidigitacao?: string | number;
  perReligiao?: string | number;
  perSobrevivencia?: string | number;

  // ── PÁGINA 1: Perícias — proficiência (checkboxes) ───────────────────────
  profAcrobacia?: boolean;
  profArcanismo?: boolean;
  profAtletismo?: boolean;
  profAtuacao?: boolean;
  profEnganacao?: boolean;
  profFurtividade?: boolean;
  profHistoria?: boolean;
  profIntimidacao?: boolean;
  profIntuicao?: boolean;
  profInvestigacao?: boolean;
  profLidarAnimais?: boolean;
  profMedicina?: boolean;
  profNatureza?: boolean;
  profPercepcao?: boolean;
  profPersuasao?: boolean;
  profPrestidigitacao?: boolean;
  profReligiao?: boolean;
  profSobrevivencia?: boolean;

  // ── PÁGINA 1: Sabedoria passiva ───────────────────────────────────────────
  sabedoriaPassiva?: string | number;

  // ── PÁGINA 1: Ataques (3 slots) ───────────────────────────────────────────
  ataque1Nome?: string;
  ataque1Bonus?: string | number;
  ataque1DanoTipo?: string;
  ataque2Nome?: string;
  ataque2Bonus?: string | number;
  ataque2DanoTipo?: string;
  ataque3Nome?: string;
  ataque3Bonus?: string | number;
  ataque3DanoTipo?: string;

  // ── PÁGINA 1: Moedas ─────────────────────────────────────────────────────
  moedaPC?: string | number; // Peças de cobre
  moedaPP?: string | number; // Peças de prata
  moedaPE?: string | number; // Electrum
  moedaPO?: string | number; // Peças de ouro
  moedaPL?: string | number; // Peças de platina

  // ── PÁGINA 1: Texto livre ─────────────────────────────────────────────────
  outrosProficienciasIdiomas?: string;
  equipamento?: string;
  caracteristicasTalentos?: string;
  tracosPersonalidade?: string;
  ideais?: string;
  vinculos?: string;
  fraquezas?: string;
  ataquesConjuracaoExtra?: string; // área extra de ataques/conjuração

  // ── PÁGINA 2: Aparência física ────────────────────────────────────────────
  nomePersonagem2?: string; // repetido no topo
  idade?: string | number;
  altura?: string;
  peso?: string;
  corOlhos?: string;
  corPele?: string;
  corCabelo?: string;

  // ── PÁGINA 2: Backstory ───────────────────────────────────────────────────
  aparenciaPersonagem?: string;
  historiaPersonagem?: string;
  nomeAliado?: string;         // campo nome dentro de Aliados
  aliadosOrganizacoes?: string;
  caracteristicasTalentos2?: string;
  tesouros?: string;

  // ── PÁGINA 3: Conjuração ──────────────────────────────────────────────────
  classeConjuradora?: string;
  atributoConjuracao?: string | number;
  cdEvitarMagias?: string | number;
  modificadorAtaqueMagico?: string | number;

  // Truques (até 8 linhas)
  truques?: string[];

  // Magias por nível: total de espaços + espaços utilizados + lista de magias
  // Nível 1
  magia1TotalEspacos?: string | number;
  magia1EspacosUsados?: string | number;
  magia1Lista?: Array<{ nome: string; prepared?: boolean }>;

  // Nível 2
  magia2TotalEspacos?: string | number;
  magia2EspacosUsados?: string | number;
  magia2Lista?: Array<{ nome: string; prepared?: boolean }>;

  // Nível 3
  magia3TotalEspacos?: string | number;
  magia3EspacosUsados?: string | number;
  magia3Lista?: Array<{ nome: string; prepared?: boolean }>;

  // Nível 4
  magia4TotalEspacos?: string | number;
  magia4EspacosUsados?: string | number;
  magia4Lista?: Array<{ nome: string; prepared?: boolean }>;

  // Nível 5
  magia5TotalEspacos?: string | number;
  magia5EspacosUsados?: string | number;
  magia5Lista?: Array<{ nome: string; prepared?: boolean }>;

  // Nível 6
  magia6TotalEspacos?: string | number;
  magia6EspacosUsados?: string | number;
  magia6Lista?: Array<{ nome: string; prepared?: boolean }>;

  // Nível 7
  magia7TotalEspacos?: string | number;
  magia7EspacosUsados?: string | number;
  magia7Lista?: Array<{ nome: string; prepared?: boolean }>;

  // Nível 8
  magia8TotalEspacos?: string | number;
  magia8EspacosUsados?: string | number;
  magia8Lista?: Array<{ nome: string; prepared?: boolean }>;

  // Nível 9
  magia9TotalEspacos?: string | number;
  magia9EspacosUsados?: string | number;
  magia9Lista?: Array<{ nome: string; prepared?: boolean }>;
}

// ─── MAPEAMENTO CAMPO → PDF ───────────────────────────────────────────────────
//
// Mapeado por posição (coordenadas) cruzado com layout visual da ficha.
// Os índices foram determinados renderizando o PDF e comparando retângulos.

export interface PdfField {
  field: string;        // Nome exato no PDF
  type: "text" | "checkbox";
}

export const FIELD_MAP: Record<keyof CharacterSheet, PdfField | PdfField[]> = {
  // ── Identidade ─────────────────────────────────────────────────────────────
  nomePersonagem:          { field: "Campo de Texto0",  type: "text" },
  classeENivel:            { field: "Campo de Texto8",  type: "text" },
  antecedente:             { field: "Campo de Texto9",  type: "text" },
  nomeJogador:             { field: "Campo de Texto10", type: "text" },
  raca:                    { field: "Campo de Texto13", type: "text" },
  alinhamento:             { field: "Campo de Texto12", type: "text" },
  pontosExperiencia:       { field: "Campo de Texto11", type: "text" },

  // ── Atributos ──────────────────────────────────────────────────────────────
  forca:                   { field: "Campo de Texto27", type: "text" },
  forcaMod:                { field: "Campo de Texto29", type: "text" },
  destreza:                { field: "Campo de Texto30", type: "text" },
  destrezaMod:             { field: "Campo de Texto33", type: "text" },
  constituicao:            { field: "Campo de Texto32", type: "text" },
  constituicaoMod:         { field: "Campo de Texto31", type: "text" },
  inteligencia:            { field: "Campo de Texto35", type: "text" },
  inteligenciaMod:         { field: "Campo de Texto34", type: "text" },
  sabedoria:               { field: "Campo de Texto36", type: "text" },
  sabedoriaMod:            { field: "Campo de Texto39", type: "text" },
  carisma:                 { field: "Campo de Texto38", type: "text" },
  carismaMod:              { field: "Campo de Texto37", type: "text" },

  // ── Combate ────────────────────────────────────────────────────────────────
  inspiracao:              { field: "Campo de Texto26", type: "text" },
  bonusProficiencia:       { field: "Campo de Texto28", type: "text" },
  classeArmadura:          { field: "Campo de Texto25", type: "text" },
  iniciativa:              { field: "Campo de Texto23", type: "text" },
  deslocamento:            { field: "Campo de Texto24", type: "text" },
  pontosVidaMaximos:       { field: "Campo de Texto42", type: "text" },
  pontosVidaAtuais:        { field: "Campo de Texto40", type: "text" },
  pontosVidaTemporarios:   { field: "Campo de Texto41", type: "text" },
  totalDados:              { field: "Campo de Texto44", type: "text" },
  dadoVida:                { field: "Campo de Texto43", type: "text" },

  // Salvaguarda contra morte — sucessos (3 checkboxes: 24, 25, 26)
  salvaguardaMorteSucessos: [
    { field: "Caixa de Seleção24", type: "checkbox" },
    { field: "Caixa de Seleção25", type: "checkbox" },
    { field: "Caixa de Seleção26", type: "checkbox" },
  ],
  // Salvaguarda contra morte — falhas (3 checkboxes: 27, 28, 29)
  salvaguardaMorteFalhas: [
    { field: "Caixa de Seleção27", type: "checkbox" },
    { field: "Caixa de Seleção28", type: "checkbox" },
    { field: "Caixa de Seleção29", type: "checkbox" },
  ],

  // ── Salvaguardas (valores) ─────────────────────────────────────────────────
  salvForca:               { field: "Campo de Texto60", type: "text" },
  salvDestreza:            { field: "Campo de Texto61", type: "text" },
  salvConstituicao:        { field: "Campo de Texto62", type: "text" },
  salvInteligencia:        { field: "Campo de Texto63", type: "text" },
  salvSabedoria:           { field: "Campo de Texto64", type: "text" },
  salvCarisma:             { field: "Campo de Texto65", type: "text" },

  // ── Salvaguardas (proficiência — checkboxes 0-5) ───────────────────────────
  profSalvForca:           { field: "Caixa de Seleção0", type: "checkbox" },
  profSalvDestreza:        { field: "Caixa de Seleção1", type: "checkbox" },
  profSalvConstituicao:    { field: "Caixa de Seleção2", type: "checkbox" },
  profSalvInteligencia:    { field: "Caixa de Seleção3", type: "checkbox" },
  profSalvSabedoria:       { field: "Caixa de Seleção4", type: "checkbox" },
  profSalvCarisma:         { field: "Caixa de Seleção5", type: "checkbox" },

  // ── Perícias (valores) ─────────────────────────────────────────────────────
  perAcrobacia:            { field: "Campo de Texto66", type: "text" },
  perArcanismo:            { field: "Campo de Texto67", type: "text" },
  perAtletismo:            { field: "Campo de Texto68", type: "text" },
  perAtuacao:              { field: "Campo de Texto69", type: "text" },
  perEnganacao:            { field: "Campo de Texto70", type: "text" },
  perFurtividade:          { field: "Campo de Texto71", type: "text" },
  perHistoria:             { field: "Campo de Texto72", type: "text" },
  perIntimidacao:          { field: "Campo de Texto73", type: "text" },
  perIntuicao:             { field: "Campo de Texto74", type: "text" },
  perInvestigacao:         { field: "Campo de Texto75", type: "text" },
  perLidarAnimais:         { field: "Campo de Texto76", type: "text" },
  perMedicina:             { field: "Campo de Texto77", type: "text" },
  perNatureza:             { field: "Campo de Texto78", type: "text" },
  perPercepcao:            { field: "Campo de Texto79", type: "text" },
  perPersuasao:            { field: "Campo de Texto80", type: "text" },
  perPrestidigitacao:      { field: "Campo de Texto81", type: "text" },
  perReligiao:             { field: "Campo de Texto82", type: "text" },
  perSobrevivencia:        { field: "Campo de Texto83", type: "text" },

  // ── Perícias (proficiência — checkboxes 6-23) ──────────────────────────────
  profAcrobacia:           { field: "Caixa de Seleção6",  type: "checkbox" },
  profArcanismo:           { field: "Caixa de Seleção7",  type: "checkbox" },
  profAtletismo:           { field: "Caixa de Seleção8",  type: "checkbox" },
  profAtuacao:             { field: "Caixa de Seleção9",  type: "checkbox" },
  profEnganacao:           { field: "Caixa de Seleção10", type: "checkbox" },
  profFurtividade:         { field: "Caixa de Seleção11", type: "checkbox" },
  profHistoria:            { field: "Caixa de Seleção12", type: "checkbox" },
  profIntimidacao:         { field: "Caixa de Seleção13", type: "checkbox" },
  profIntuicao:            { field: "Caixa de Seleção14", type: "checkbox" },
  profInvestigacao:        { field: "Caixa de Seleção15", type: "checkbox" },
  profLidarAnimais:        { field: "Caixa de Seleção16", type: "checkbox" },
  profMedicina:            { field: "Caixa de Seleção17", type: "checkbox" },
  profNatureza:            { field: "Caixa de Seleção18", type: "checkbox" },
  profPercepcao:           { field: "Caixa de Seleção19", type: "checkbox" },
  profPersuasao:           { field: "Caixa de Seleção20", type: "checkbox" },
  profPrestidigitacao:     { field: "Caixa de Seleção21", type: "checkbox" },
  profReligiao:            { field: "Caixa de Seleção22", type: "checkbox" },
  profSobrevivencia:       { field: "Caixa de Seleção23", type: "checkbox" },

  // ── Sabedoria passiva ──────────────────────────────────────────────────────
  sabedoriaPassiva:        { field: "Campo de Texto54", type: "text" },

  // ── Ataques (3 slots: nome | bônus | dano/tipo) ───────────────────────────
  ataque1Nome:             { field: "Campo de Texto45", type: "text" },
  ataque1Bonus:            { field: "Campo de Texto48", type: "text" },
  ataque1DanoTipo:         { field: "Campo de Texto51", type: "text" },
  ataque2Nome:             { field: "Campo de Texto46", type: "text" },
  ataque2Bonus:            { field: "Campo de Texto49", type: "text" },
  ataque2DanoTipo:         { field: "Campo de Texto52", type: "text" },
  ataque3Nome:             { field: "Campo de Texto47", type: "text" },
  ataque3Bonus:            { field: "Campo de Texto50", type: "text" },
  ataque3DanoTipo:         { field: "Campo de Texto53", type: "text" },

  // ── Moedas ─────────────────────────────────────────────────────────────────
  moedaPC:                 { field: "Campo de Texto55", type: "text" },
  moedaPP:                 { field: "Campo de Texto57", type: "text" },
  moedaPE:                 { field: "Campo de Texto58", type: "text" },
  moedaPO:                 { field: "Campo de Texto59", type: "text" },
  moedaPL:                 { field: "Campo de Texto56", type: "text" },

  // ── Texto livre (página 1) ─────────────────────────────────────────────────
  outrosProficienciasIdiomas: { field: "Campo de Texto7",  type: "text" },
  equipamento:               { field: "Campo de Texto6",  type: "text" },
  caracteristicasTalentos:   { field: "Campo de Texto14", type: "text" },
  tracosPersonalidade:       { field: "Campo de Texto1",  type: "text" },
  ideais:                    { field: "Campo de Texto2",  type: "text" },
  vinculos:                  { field: "Campo de Texto3",  type: "text" },
  fraquezas:                 { field: "Campo de Texto4",  type: "text" },
  ataquesConjuracaoExtra:    { field: "Campo de Texto5",  type: "text" },

  // ── Página 2: Aparência ────────────────────────────────────────────────────
  nomePersonagem2:         { field: "Campo de Texto84", type: "text" },
  idade:                   { field: "Campo de Texto85", type: "text" },
  altura:                  { field: "Campo de Texto86", type: "text" },
  peso:                    { field: "Campo de Texto87", type: "text" },
  corOlhos:                { field: "Campo de Texto90", type: "text" },
  corPele:                 { field: "Campo de Texto89", type: "text" },
  corCabelo:               { field: "Campo de Texto88", type: "text" },

  // ── Página 2: Backstory ────────────────────────────────────────────────────
  aparenciaPersonagem:     { field: "Campo de Texto15", type: "text" },
  historiaPersonagem:      { field: "Campo de Texto17",  type: "text" },
  nomeAliado:              { field: "Campo de Texto18",  type: "text" },
  aliadosOrganizacoes:     { field: "Campo de Texto209",  type: "text" },
  caracteristicasTalentos2: { field: "Campo de Texto16", type: "text" },
  tesouros:                { field: "Campo de Texto16",  type: "text" }, // mesmo bloco

  // ── Página 3: Cabeçalho conjuração ────────────────────────────────────────
  classeConjuradora:       { field: "Campo de Texto19",  type: "text" },
  atributoConjuracao:      { field: "Campo de Texto20",  type: "text" },
  cdEvitarMagias:          { field: "Campo de Texto21",  type: "text" },
  modificadorAtaqueMagico: { field: "Campo de Texto22",  type: "text" },

  // ── Truques (8 linhas: 134-141) ────────────────────────────────────────────
  truques: [
    { field: "Campo de Texto134", type: "text" },
    { field: "Campo de Texto135", type: "text" },
    { field: "Campo de Texto136", type: "text" },
    { field: "Campo de Texto137", type: "text" },
    { field: "Campo de Texto138", type: "text" },
    { field: "Campo de Texto139", type: "text" },
    { field: "Campo de Texto140", type: "text" },
    { field: "Campo de Texto141", type: "text" },
  ],

  // ── Nível 1 (espaços + ~13 magias com checkbox prep) ──────────────────────
  magia1TotalEspacos:  { field: "Campo de Texto104", type: "text" },
  magia1EspacosUsados: { field: "Campo de Texto103", type: "text" },
  magia1Lista: [
    { field: "Campo de Texto109", type: "text" },
    { field: "Campo de Texto110", type: "text" },
    { field: "Campo de Texto111", type: "text" },
    { field: "Campo de Texto112", type: "text" },
    { field: "Campo de Texto113", type: "text" },
    { field: "Campo de Texto114", type: "text" },
    { field: "Campo de Texto115", type: "text" },
    { field: "Campo de Texto116", type: "text" },
    { field: "Campo de Texto117", type: "text" },
    { field: "Campo de Texto118", type: "text" },
    { field: "Campo de Texto119", type: "text" },
    { field: "Campo de Texto120", type: "text" },
    // checkboxes prep: Caixa de Seleção110-122
  ],

  // ── Nível 2 ────────────────────────────────────────────────────────────────
  magia2TotalEspacos:  { field: "Campo de Texto92", type: "text" },  // reaproveitado
  magia2EspacosUsados: { field: "Campo de Texto91", type: "text" },
  magia2Lista: [],

  // ── Nível 3 ────────────────────────────────────────────────────────────────
  magia3TotalEspacos:  { field: "Campo de Texto91", type: "text" },
  magia3EspacosUsados: { field: "Campo de Texto91", type: "text" },
  magia3Lista: [],

  // Níveis 4-9 seguem o mesmo padrão visual (campos 95-101, listas 163-208)
  magia4TotalEspacos:  { field: "Campo de Texto95", type: "text" },
  magia4EspacosUsados: { field: "Campo de Texto96", type: "text" },
  magia4Lista: [],
  magia5TotalEspacos:  { field: "Campo de Texto97", type: "text" },
  magia5EspacosUsados: { field: "Campo de Texto98", type: "text" },
  magia5Lista: [],
  magia6TotalEspacos:  { field: "Campo de Texto99", type: "text" },
  magia6EspacosUsados: { field: "Campo de Texto100", type: "text" },
  magia6Lista: [],
  magia7TotalEspacos:  { field: "Campo de Texto101", type: "text" },
  magia7EspacosUsados: { field: "Campo de Texto102", type: "text" },
  magia7Lista: [],
  magia8TotalEspacos:  { field: "Campo de Texto105", type: "text" },
  magia8EspacosUsados: { field: "Campo de Texto106", type: "text" },
  magia8Lista: [],
  magia9TotalEspacos:  { field: "Campo de Texto107", type: "text" },
  magia9EspacosUsados: { field: "Campo de Texto108", type: "text" },
  magia9Lista: [],
};

// ── Mapeamento detalhado de magias por nível ──────────────────────────────────
// Cada nível tem: campo de espaços totais, espaços usados, N linhas de texto
// e N checkboxes de "preparada"

export interface SpellLevelMap {
  totalEspacos: string;
  espacosUsados: string;
  linhas: string[];        // nomes das magias
  checkboxes: string[];    // prepared
}

export const SPELL_LEVEL_MAP: Record<number, SpellLevelMap> = {
  1: {
    totalEspacos:  "Campo de Texto104",
    espacosUsados: "Campo de Texto103",
    linhas: [
      "Campo de Texto109",
      "Campo de Texto110",
      "Campo de Texto111",
      "Campo de Texto112",
      "Campo de Texto113",
      "Campo de Texto114",
      "Campo de Texto115",
      "Campo de Texto116",
      "Campo de Texto117",
      "Campo de Texto118",
      "Campo de Texto119",
      "Campo de Texto120",
    ],
    checkboxes: [
      "Caixa de Seleção53",
      "Caixa de Seleção54",
      "Caixa de Seleção33",
      "Caixa de Seleção34",
      "Caixa de Seleção35",
      "Caixa de Seleção36",
      "Caixa de Seleção37",
      "Caixa de Seleção38",
      "Caixa de Seleção39",
      "Caixa de Seleção40",
      "Caixa de Seleção41",
      "Caixa de Seleção42",
    ],
  },
  2: {
    totalEspacos:  "Campo de Texto105",
    espacosUsados: "Campo de Texto102",
    linhas: [
      "Campo de Texto121",
      "Campo de Texto122",
      "Campo de Texto123",
      "Campo de Texto124",
      "Campo de Texto125",
      "Campo de Texto126",
      "Campo de Texto127",
      "Campo de Texto128",
      "Campo de Texto129",
      "Campo de Texto130",
      "Campo de Texto131",
      "Campo de Texto132",
      "Campo de Texto133",
    ],
    checkboxes: [
      "Caixa de Seleção49",
      "Caixa de Seleção48",
      "Caixa de Seleção47",
      "Caixa de Seleção46",
      "Caixa de Seleção45",
      "Caixa de Seleção44",
      "Caixa de Seleção43",
      "Caixa de Seleção32",
      "Caixa de Seleção31",
      "Caixa de Seleção30",
      "Caixa de Seleção50",
      "Caixa de Seleção51",
      "Caixa de Seleção52",
    ],
  },
  3: {
    totalEspacos:  "Campo de Texto92",
    espacosUsados: "Campo de Texto91",
    linhas: [
      "Campo de Texto208",
      "Campo de Texto207",
      "Campo de Texto206",
      "Campo de Texto205",
      "Campo de Texto204",
      "Campo de Texto203",
      "Campo de Texto202",
      "Campo de Texto201",
      "Campo de Texto200",
      "Campo de Texto199",
      "Campo de Texto198",
      "Campo de Texto197",
      "Campo de Texto196",
    ],
    checkboxes: [
      "Caixa de Seleção110",
      "Caixa de Seleção111",
      "Caixa de Seleção112",
      "Caixa de Seleção113",
      "Caixa de Seleção114",
      "Caixa de Seleção115",
      "Caixa de Seleção116",
      "Caixa de Seleção117",
      "Caixa de Seleção118",
      "Caixa de Seleção119",
      "Caixa de Seleção120",
      "Caixa de Seleção121",
      "Caixa de Seleção122",
    ],
  },
  4: {
    totalEspacos:  "Campo de Texto97",
    espacosUsados: "Campo de Texto98",
    linhas: [
      "Campo de Texto195",
      "Campo de Texto194",
      "Campo de Texto193",
      "Campo de Texto192",
      "Campo de Texto191",
      "Campo de Texto190",
      "Campo de Texto189",
      "Campo de Texto188",
      "Campo de Texto187",
      "Campo de Texto186",
      "Campo de Texto185",
      "Campo de Texto184",
      "Campo de Texto183",
    ],
    checkboxes: [
      "Caixa de Seleção97",
      "Caixa de Seleção98",
      "Caixa de Seleção99",
      "Caixa de Seleção100",
      "Caixa de Seleção101",
      "Caixa de Seleção102",
      "Caixa de Seleção103",
      "Caixa de Seleção104",
      "Caixa de Seleção105",
      "Caixa de Seleção106",
      "Caixa de Seleção107",
      "Caixa de Seleção108",
      "Caixa de Seleção109",
    ],
  },
  5: {
    totalEspacos:  "Campo de Texto106",
    espacosUsados: "Campo de Texto99",
    linhas: [
      "Campo de Texto182",
      "Campo de Texto181",
      "Campo de Texto180",
      "Campo de Texto179",
      "Campo de Texto178",
      "Campo de Texto177",
      "Campo de Texto176",
      "Campo de Texto175",
      "Campo de Texto174",
    ],
    checkboxes: [
      "Caixa de Seleção74",
      "Caixa de Seleção73",
      "Caixa de Seleção61",
      "Caixa de Seleção60",
      "Caixa de Seleção59",
      "Caixa de Seleção72",
      "Caixa de Seleção71",
      "Caixa de Seleção70",
      "Caixa de Seleção69",
    ],
  },
  6: {
    totalEspacos:  "Campo de Texto93",
    espacosUsados: "Campo de Texto94",
    linhas: [
      "Campo de Texto173",
      "Campo de Texto172",
      "Campo de Texto171",
      "Campo de Texto170",
      "Campo de Texto169",
      "Campo de Texto168",
      "Campo de Texto167",
      "Campo de Texto166",
      "Campo de Texto165",
    ],
    checkboxes: [
      "Caixa de Seleção88",
      "Caixa de Seleção89",
      "Caixa de Seleção90",
      "Caixa de Seleção91",
      "Caixa de Seleção92",
      "Caixa de Seleção93",
      "Caixa de Seleção94",
      "Caixa de Seleção95",
    ],
  },
  7: {
    totalEspacos:  "Campo de Texto95",
    espacosUsados: "Campo de Texto96",
    linhas: [
      "Campo de Texto164",
      "Campo de Texto163",
      "Campo de Texto162",
      "Campo de Texto161",
      "Campo de Texto160",
      "Campo de Texto159",
      "Campo de Texto158",
      "Campo de Texto157",
      "Campo de Texto156",
    ],
    checkboxes: [
      "Caixa de Seleção79",
      "Caixa de Seleção80",
      "Caixa de Seleção81",
      "Caixa de Seleção82",
      "Caixa de Seleção83",
      "Caixa de Seleção84",
      "Caixa de Seleção85",
      "Caixa de Seleção86",
      "Caixa de Seleção87",
    ],
  },
  8: {
    totalEspacos:  "Campo de Texto108",
    espacosUsados: "Campo de Texto101",
    linhas: [
      "Campo de Texto155",
      "Campo de Texto154",
      "Campo de Texto153",
      "Campo de Texto152",
      "Campo de Texto151",
      "Campo de Texto150",
      "Campo de Texto149",
    ],
    checkboxes: [
      "Caixa de Seleção56",
      "Caixa de Seleção57",
      "Caixa de Seleção58",
      "Caixa de Seleção75",
      "Caixa de Seleção76",
      "Caixa de Seleção77",
      "Caixa de Seleção78",
    ],
  },
  9: {
    totalEspacos:  "Campo de Texto107",
    espacosUsados: "Campo de Texto100",
    linhas: [
      "Campo de Texto148",
      "Campo de Texto147",
      "Campo de Texto146",
      "Campo de Texto145",
      "Campo de Texto144",
      "Campo de Texto143",
      "Campo de Texto142",
    ],
    checkboxes: [
      "Caixa de Seleção62",
      "Caixa de Seleção63",
      "Caixa de Seleção64",
      "Caixa de Seleção65",
      "Caixa de Seleção66",
      "Caixa de Seleção67",
      "Caixa de Seleção68",
    ],
  },
};

// ── Truques (página 3, coluna esquerda, linhas 134-141) ───────────────────────
export const CANTRIP_FIELDS = [
  "Campo de Texto134","Campo de Texto135","Campo de Texto136","Campo de Texto137",
  "Campo de Texto138","Campo de Texto139","Campo de Texto140","Campo de Texto141",
];
