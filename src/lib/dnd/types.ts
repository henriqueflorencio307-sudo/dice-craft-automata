export interface CharacterSheet {
  nomePersonagem?: string;
  classeENivel?: string;
  antecedente?: string;
  nomeJogador?: string;
  raca?: string;
  alinhamento?: string;
  pontosExperiencia?: string | number;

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

  inspiracao?: string | number;
  bonusProficiencia?: string | number;
  classeArmadura?: string | number;
  iniciativa?: string | number;
  deslocamento?: string | number;
  pontosVidaMaximos?: string | number;
  pontosVidaAtuais?: string | number;
  pontosVidaTemporarios?: string | number;
  totalDados?: string | number;
  dadoVida?: string;
  salvaguardaMorteSucessos?: number;
  salvaguardaMorteFalhas?: number;

  salvForca?: string | number;
  salvDestreza?: string | number;
  salvConstituicao?: string | number;
  salvInteligencia?: string | number;
  salvSabedoria?: string | number;
  salvCarisma?: string | number;

  profSalvForca?: boolean;
  profSalvDestreza?: boolean;
  profSalvConstituicao?: boolean;
  profSalvInteligencia?: boolean;
  profSalvSabedoria?: boolean;
  profSalvCarisma?: boolean;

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

  sabedoriaPassiva?: string | number;

  ataque1Nome?: string;
  ataque1Bonus?: string | number;
  ataque1DanoTipo?: string;
  ataque2Nome?: string;
  ataque2Bonus?: string | number;
  ataque2DanoTipo?: string;
  ataque3Nome?: string;
  ataque3Bonus?: string | number;
  ataque3DanoTipo?: string;

  moedaPC?: string | number;
  moedaPP?: string | number;
  moedaPE?: string | number;
  moedaPO?: string | number;
  moedaPL?: string | number;

  outrosProficienciasIdiomas?: string;
  equipamento?: string;
  caracteristicasTalentos?: string;
  tracosPersonalidade?: string;
  ideais?: string;
  vinculos?: string;
  fraquezas?: string;
  ataquesConjuracaoExtra?: string;

  nomePersonagem2?: string;
  idade?: string | number;
  altura?: string;
  peso?: string;
  corOlhos?: string;
  corPele?: string;
  corCabelo?: string;

  aparenciaPersonagem?: string;
  historiaPersonagem?: string;
  nomeAliado?: string;
  aliadosOrganizacoes?: string;
  caracteristicasTalentos2?: string;
  tesouros?: string;

  classeConjuradora?: string;
  atributoConjuracao?: string | number;
  cdEvitarMagias?: string | number;
  modificadorAtaqueMagico?: string | number;

  truques?: string[];

  magia1TotalEspacos?: string | number;
  magia1EspacosUsados?: string | number;
  magia1Lista?: Array<{ nome: string; prepared?: boolean }>;
  magia2TotalEspacos?: string | number;
  magia2EspacosUsados?: string | number;
  magia2Lista?: Array<{ nome: string; prepared?: boolean }>;
  magia3TotalEspacos?: string | number;
  magia3EspacosUsados?: string | number;
  magia3Lista?: Array<{ nome: string; prepared?: boolean }>;
  magia4TotalEspacos?: string | number;
  magia4EspacosUsados?: string | number;
  magia4Lista?: Array<{ nome: string; prepared?: boolean }>;
  magia5TotalEspacos?: string | number;
  magia5EspacosUsados?: string | number;
  magia5Lista?: Array<{ nome: string; prepared?: boolean }>;
  magia6TotalEspacos?: string | number;
  magia6EspacosUsados?: string | number;
  magia6Lista?: Array<{ nome: string; prepared?: boolean }>;
  magia7TotalEspacos?: string | number;
  magia7EspacosUsados?: string | number;
  magia7Lista?: Array<{ nome: string; prepared?: boolean }>;
  magia8TotalEspacos?: string | number;
  magia8EspacosUsados?: string | number;
  magia8Lista?: Array<{ nome: string; prepared?: boolean }>;
  magia9TotalEspacos?: string | number;
  magia9EspacosUsados?: string | number;
  magia9Lista?: Array<{ nome: string; prepared?: boolean }>;
}

export type Ability = "forca" | "destreza" | "constituicao" | "inteligencia" | "sabedoria" | "carisma";
