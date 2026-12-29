import type { Ability } from "./types";

export const ABILITIES: Ability[] = ["forca", "destreza", "constituicao", "inteligencia", "sabedoria", "carisma"];

export const ABILITY_LABEL: Record<Ability, string> = {
  forca: "Força",
  destreza: "Destreza",
  constituicao: "Constituição",
  inteligencia: "Inteligência",
  sabedoria: "Sabedoria",
  carisma: "Carisma",
};

export const SKILLS: { key: string; label: string; ability: Ability }[] = [
  { key: "Acrobacia", label: "Acrobacia", ability: "destreza" },
  { key: "Arcanismo", label: "Arcanismo", ability: "inteligencia" },
  { key: "Atletismo", label: "Atletismo", ability: "forca" },
  { key: "Atuacao", label: "Atuação", ability: "carisma" },
  { key: "Enganacao", label: "Enganação", ability: "carisma" },
  { key: "Furtividade", label: "Furtividade", ability: "destreza" },
  { key: "Historia", label: "História", ability: "inteligencia" },
  { key: "Intimidacao", label: "Intimidação", ability: "carisma" },
  { key: "Intuicao", label: "Intuição", ability: "sabedoria" },
  { key: "Investigacao", label: "Investigação", ability: "inteligencia" },
  { key: "LidarAnimais", label: "Lidar com Animais", ability: "sabedoria" },
  { key: "Medicina", label: "Medicina", ability: "sabedoria" },
  { key: "Natureza", label: "Natureza", ability: "inteligencia" },
  { key: "Percepcao", label: "Percepção", ability: "sabedoria" },
  { key: "Persuasao", label: "Persuasão", ability: "carisma" },
  { key: "Prestidigitacao", label: "Prestidigitação", ability: "destreza" },
  { key: "Religiao", label: "Religião", ability: "inteligencia" },
  { key: "Sobrevivencia", label: "Sobrevivência", ability: "sabedoria" },
];

export const ALIGNMENTS = [
  "Leal e Bom", "Neutro e Bom", "Caótico e Bom",
  "Leal e Neutro", "Neutro", "Caótico e Neutro",
  "Leal e Mau", "Neutro e Mau", "Caótico e Mau",
];

export interface RaceDef {
  nome: string;
  bonus: Partial<Record<Ability, number>>;
  deslocamento: number;
  idiomas: string[];
  tracos: string[];
  resumo: string;
  pericias?: string[]; // proficiências fixas da raça
  subracas?: { nome: string; bonus: Partial<Record<Ability, number>>; tracos: string[]; deslocamento?: number }[];
}

export const RACES: RaceDef[] = [
  {
    nome: "Humano",
    resumo: "Versáteis e ambiciosos: +1 em todos os atributos.",
    bonus: { forca: 1, destreza: 1, constituicao: 1, inteligencia: 1, sabedoria: 1, carisma: 1 },
    deslocamento: 9,
    idiomas: ["Comum", "Um idioma adicional"],
    tracos: ["Versátil"],
  },
  {
    nome: "Elfo",
    resumo: "Graciosos e longevos, com sentidos aguçados.",
    bonus: { destreza: 2 },
    deslocamento: 9,
    idiomas: ["Comum", "Élfico"],
    tracos: ["Visão no Escuro", "Sentidos Aguçados (prof. Percepção)", "Ancestral Feérico", "Transe"],
    pericias: ["Percepcao"],
    subracas: [
      { nome: "Alto Elfo", bonus: { inteligencia: 1 }, tracos: ["Treinamento com Armas Élficas", "Truque (mago)", "Idioma extra"] },
      { nome: "Elfo da Floresta", bonus: { sabedoria: 1 }, deslocamento: 10.5, tracos: ["Treinamento com Armas Élficas", "Pés Ligeiros (+1,5m desloc.)", "Máscara da Natureza"] },
      { nome: "Elfo Negro (Drow)", bonus: { carisma: 1 }, tracos: ["Visão no Escuro Superior", "Sensibilidade à Luz Solar", "Magia Drow", "Treinamento com Armas Drow"] },
    ],
  },
  {
    nome: "Anão",
    resumo: "Resistentes e teimosos, difíceis de derrubar.",
    bonus: { constituicao: 2 },
    deslocamento: 7.5,
    idiomas: ["Comum", "Anão"],
    tracos: ["Visão no Escuro", "Resiliência Anã", "Treinamento de Combate Anão", "Perícia com Ferramentas", "Conhecimento em Pedras"],
    subracas: [
      { nome: "Anão da Colina", bonus: { sabedoria: 1 }, tracos: ["Tenacidade Anã (+1 PV/nível)"] },
      { nome: "Anão da Montanha", bonus: { forca: 2 }, tracos: ["Treinamento com Armaduras Anãs"] },
    ],
  },
  {
    nome: "Halfling",
    resumo: "Pequenos, corajosos e incrivelmente sortudos.",
    bonus: { destreza: 2 },
    deslocamento: 7.5,
    idiomas: ["Comum", "Halfling"],
    tracos: ["Sortudo", "Bravura", "Agilidade Halfling"],
    subracas: [
      { nome: "Pés Leves", bonus: { carisma: 1 }, tracos: ["Furtividade Natural"] },
      { nome: "Robusto", bonus: { constituicao: 1 }, tracos: ["Resiliência Robusta"] },
    ],
  },
  {
    nome: "Draconato",
    resumo: "Descendentes de dragões, com arma de sopro.",
    bonus: { forca: 2, carisma: 1 },
    deslocamento: 9,
    idiomas: ["Comum", "Dracônico"],
    tracos: ["Ancestralidade Dracônica", "Arma de Sopro", "Resistência a Dano"],
  },
  {
    nome: "Gnomo",
    resumo: "Curiosos e inventivos, resistentes à magia.",
    bonus: { inteligencia: 2 },
    deslocamento: 7.5,
    idiomas: ["Comum", "Gnômico"],
    tracos: ["Visão no Escuro", "Esperteza Gnômica"],
    subracas: [
      { nome: "Gnomo da Floresta", bonus: { destreza: 1 }, tracos: ["Ilusionista Nato", "Falar com Pequenos Animais"] },
      { nome: "Gnomo das Rochas", bonus: { constituicao: 1 }, tracos: ["Conhecimento de Artífice", "Brincalhão"] },
    ],
  },
  {
    nome: "Meio-Elfo",
    resumo: "Carismáticos e adaptáveis, com perícias extras.",
    bonus: { carisma: 2 },
    deslocamento: 9,
    idiomas: ["Comum", "Élfico", "Um idioma adicional"],
    tracos: ["Visão no Escuro", "Ancestral Feérico", "+1 em dois atributos à escolha", "Versatilidade em Perícia (duas perícias à escolha)"],
  },
  {
    nome: "Meio-Orc",
    resumo: "Fortes e implacáveis no combate corpo a corpo.",
    bonus: { forca: 2, constituicao: 1 },
    deslocamento: 9,
    idiomas: ["Comum", "Orc"],
    tracos: ["Visão no Escuro", "Ameaçador (prof. Intimidação)", "Resistência Implacável", "Ataques Selvagens"],
    pericias: ["Intimidacao"],
  },
  {
    nome: "Tiefling",
    resumo: "Herança infernal, carisma e resistência a fogo.",
    bonus: { inteligencia: 1, carisma: 2 },
    deslocamento: 9,
    idiomas: ["Comum", "Infernal"],
    tracos: ["Visão no Escuro", "Resistência Infernal (fogo)", "Legado Infernal"],
  },
];

export type Caster = "full" | "half" | "third" | "warlock" | "none";

export interface ClassDef {
  nome: keyof typeof CLASS_SLUG;
  resumo: string;
  dadoVida: number; // d6/8/10/12
  salvas: Ability[];
  atributoPrincipal: Ability[];
  pericias: { escolher: number; opcoes: string[] };
  armaduras: string[];
  armas: string[];
  ferramentas?: string[];
  equipamento: string;
  caster: Caster;
  atributoConjuracao?: Ability;
  subclasse: { nivel: number; opcoes: string[] };
  ataquePadrao?: { nome: string; ability: Ability; dano: string };
}

export const CASTER_SUBCLASSES = [
  "Trapaceiro Arcano",
  "Cavaleiro Arcano",
]

export const CLASSES: ClassDef[] = [
  {
    nome: "Bárbaro", resumo: "Guerreiro primitivo que luta em fúria, aguenta muito dano e bate forte.",
    dadoVida: 12, salvas: ["forca", "constituicao"], atributoPrincipal: ["forca"],
    pericias: { escolher: 2, opcoes: ["Atletismo", "Intimidacao", "LidarAnimais", "Natureza", "Percepcao", "Sobrevivencia"] },
    armaduras: ["leves", "médias", "escudos"], armas: ["simples", "marciais"],
    equipamento: "Machado Grande ou qualquer arma marcial corpo-a-corpo; 2 machadinhas ou qualquer arma simples; pacote do aventureiro; 4 azagaias",
    caster: "none", subclasse: { nivel: 3, opcoes: ["Caminho do Berserker", "Caminho do Guerreiro Totêmico"] },
    ataquePadrao: { nome: "Machado Grande", ability: "forca", dano: "1d12 cortante" },
  },
  {
    nome: "Bardo", resumo: "Artista mágico que inspira aliados, controla inimigos e sabe um pouco de tudo.",
    dadoVida: 8, salvas: ["destreza", "carisma"], atributoPrincipal: ["carisma"],
    pericias: { escolher: 3, opcoes: SKILLS.map(s => s.key) },
    armaduras: ["leves"], armas: ["simples", "bestas de mão", "espadas longas", "rapieiras", "espadas curtas"],
    ferramentas: ["três instrumentos musicais à sua escolha"],
    equipamento: "Rapieira ou espada longa ou qualquer arma simples; pacote do diplomata ou do artista; alaúde ou outro instrumento; armadura de couro e adaga",
    caster: "full", atributoConjuracao: "carisma",
    subclasse: { nivel: 3, opcoes: ["Colégio do Conhecimento", "Colégio do Valor"] },
    ataquePadrao: { nome: "Rapieira", ability: "destreza", dano: "1d8 perfurante" },
  },
  {
    nome: "Bruxo", resumo: "Conjurador que ganhou poder em um pacto com uma entidade sobrenatural.",
    dadoVida: 8, salvas: ["sabedoria", "carisma"], atributoPrincipal: ["carisma"],
    pericias: { escolher: 2, opcoes: ["Arcanismo", "Enganacao", "Historia", "Intimidacao", "Investigacao", "Natureza", "Religiao"] },
    armaduras: ["leves"], armas: ["simples"],
    equipamento: "Besta leve e 20 flechetas ou qualquer arma simples; bolsa de componentes ou foco arcano; pacote de erudito ou do masmorreiro; armadura de couro, qualquer arma simples e duas adagas",
    caster: "warlock", atributoConjuracao: "carisma",
    subclasse: { nivel: 1, opcoes: ["Arquifada", "Demônio", "Grande Antigo"] },
    ataquePadrao: { nome: "Rajada Mística (truque)", ability: "carisma", dano: "1d10 energia" },
  },
  {
    nome: "Clérigo", resumo: "Campeão divino que cura, protege o grupo e castiga inimigos.",
    dadoVida: 8, salvas: ["sabedoria", "carisma"], atributoPrincipal: ["sabedoria"],
    pericias: { escolher: 2, opcoes: ["Historia", "Intuicao", "Medicina", "Persuasao", "Religiao"] },
    armaduras: ["leves", "médias", "escudos"], armas: ["simples"],
    equipamento: "Maça ou martelo de guerra; cota de escamas, armadura de couro ou cota de malha; besta leve e 20 flechetas ou qualquer arma simples; pacote do sacerdote; escudo e símbolo sagrado",
    caster: "full", atributoConjuracao: "sabedoria",
    subclasse: { nivel: 1, opcoes: ["Domínio do Conhecimento", "Domínio da Vida", "Domínio da Luz", "Domínio da Natureza", "Domínio da Tempestade", "Domínio da Trapaça", "Domínio da Guerra"] },
    ataquePadrao: { nome: "Maça", ability: "forca", dano: "1d6 contundente" },
  },
  {
    nome: "Druida", resumo: "Guardião da natureza que conjura magias e se transforma em animais.",
    dadoVida: 8, salvas: ["inteligencia", "sabedoria"], atributoPrincipal: ["sabedoria"],
    pericias: { escolher: 2, opcoes: ["Arcanismo", "LidarAnimais", "Intuicao", "Medicina", "Natureza", "Percepcao", "Religiao", "Sobrevivencia"] },
    armaduras: ["leves não-metálicas", "médias não-metálicas", "escudos não-metálicos"],
    armas: ["bordões", "cimitarras", "foices", "fundas", "lanças", "adagas", "azagaias", "maças", "porretes"],
    ferramentas: ["kit do herbalista"],
    equipamento: "Escudo de madeira ou qualquer arma simples; cimitarra ou qualquer arma corpo-a-corpo simples; armadura de couro, pacote do explorador e foco druídico",
    caster: "full", atributoConjuracao: "sabedoria",
    subclasse: { nivel: 2, opcoes: ["Círculo da Terra", "Círculo da Lua"] },
    ataquePadrao: { nome: "Cimitarra", ability: "destreza", dano: "1d6 cortante" },
  },
  {
    nome: "Feiticeiro", resumo: "Conjurador com magia inata no sangue, capaz de moldar as próprias magias.",
    dadoVida: 6, salvas: ["constituicao", "carisma"], atributoPrincipal: ["carisma"],
    pericias: { escolher: 2, opcoes: ["Arcanismo", "Enganacao", "Intuicao", "Intimidacao", "Persuasao", "Religiao"] },
    armaduras: [], armas: ["adagas", "dardos", "fundas", "bordões", "bestas leves"],
    equipamento: "Besta leve e 20 flechetas ou qualquer arma simples; bolsa de componentes ou foco arcano; pacote do masmorreiro ou de erudito; duas adagas",
    caster: "full", atributoConjuracao: "carisma",
    subclasse: { nivel: 1, opcoes: ["Linhagem Dracônica", "Magia Selvagem"] },
    ataquePadrao: { nome: "Raio de Fogo (truque)", ability: "carisma", dano: "1d10 fogo" },
  },
  {
    nome: "Guerreiro", resumo: "Mestre das armas e armaduras: simples de jogar e eficiente em qualquer grupo.",
    dadoVida: 10, salvas: ["forca", "constituicao"], atributoPrincipal: ["forca", "destreza"],
    pericias: { escolher: 2, opcoes: ["Acrobacia", "LidarAnimais", "Atletismo", "Historia", "Intuicao", "Intimidacao", "Percepcao", "Sobrevivencia"] },
    armaduras: ["todas", "escudos"], armas: ["simples", "marciais"],
    equipamento: "Cota de malha ou armadura de couro, arco longo e 20 flechas; arma marcial e escudo ou duas armas marciais; besta de mão e 20 flechetas ou 2 machadinhas; pacote do masmorreiro ou do explorador",
    caster: "none", subclasse: { nivel: 3, opcoes: ["Campeão", "Mestre de Batalha", "Cavaleiro Arcano"] },
    ataquePadrao: { nome: "Espada Longa", ability: "forca", dano: "1d8 cortante" },
  },
  {
    nome: "Ladino", resumo: "Especialista em furtividade, truques e ataques precisos.",
    dadoVida: 8, salvas: ["destreza", "inteligencia"], atributoPrincipal: ["destreza"],
    pericias: { escolher: 4, opcoes: ["Acrobacia", "Atletismo", "Enganacao", "Intuicao", "Intimidacao", "Investigacao", "Percepcao", "Atuacao", "Persuasao", "Prestidigitacao", "Furtividade"] },
    armaduras: ["leves"], armas: ["simples", "bestas de mão", "espadas longas", "rapieiras", "espadas curtas"],
    ferramentas: ["ferramentas de ladrão"],
    equipamento: "Rapieira ou espada curta; arco curto e aljava com 20 flechas ou espada curta; pacote do ladrão; armadura de couro, duas adagas e ferramentas de ladrão",
    caster: "none", subclasse: { nivel: 3, opcoes: ["Ladrão", "Trapaceiro Arcano", "Assassino"] },
    ataquePadrao: { nome: "Rapieira", ability: "destreza", dano: "1d8 perfurante" },
  },
  {
    nome: "Mago", resumo: "Estudioso do arcano com a maior variedade de magias do jogo.",
    dadoVida: 6, salvas: ["inteligencia", "sabedoria"], atributoPrincipal: ["inteligencia"],
    pericias: { escolher: 2, opcoes: ["Arcanismo", "Historia", "Intuicao", "Investigacao", "Medicina", "Religiao"] },
    armaduras: [], armas: ["adagas", "dardos", "fundas", "bordões", "bestas leves"],
    equipamento: "Bordão ou adaga; bolsa de componentes ou foco arcano; pacote de erudito ou do masmorreiro; livro de magias",
    caster: "full", atributoConjuracao: "inteligencia",
    subclasse: { nivel: 2, opcoes: ["Escola de Abjuração", "Conjuração", "Adivinhação", "Encantamento", "Evocação", "Ilusão", "Necromancia", "Transmutação"] },
    ataquePadrao: { nome: "Raio de Fogo (truque)", ability: "inteligencia", dano: "1d10 fogo" },
  },
  {
    nome: "Monge", resumo: "Artista marcial veloz que canaliza a energia ki.",
    dadoVida: 8, salvas: ["forca", "destreza"], atributoPrincipal: ["destreza", "sabedoria"],
    pericias: { escolher: 2, opcoes: ["Acrobacia", "Atletismo", "Historia", "Intuicao", "Religiao", "Furtividade"] },
    armaduras: [], armas: ["simples", "espadas curtas"],
    ferramentas: ["um tipo de ferramenta de artesão ou instrumento musical"],
    equipamento: "Espada curta ou qualquer arma simples; pacote do masmorreiro ou do explorador; 10 dardos",
    caster: "none", subclasse: { nivel: 3, opcoes: ["Caminho da Mão Aberta", "Caminho da Sombra", "Caminho dos Quatro Elementos"] },
    ataquePadrao: { nome: "Ataque Desarmado", ability: "destreza", dano: "1d4 contundente" },
  },
  {
    nome: "Paladino", resumo: "Cavaleiro sagrado que une combate pesado, cura e magia divina.",
    dadoVida: 10, salvas: ["sabedoria", "carisma"], atributoPrincipal: ["forca", "carisma"],
    pericias: { escolher: 2, opcoes: ["Atletismo", "Intuicao", "Intimidacao", "Medicina", "Persuasao", "Religiao"] },
    armaduras: ["todas", "escudos"], armas: ["simples", "marciais"],
    equipamento: "Arma marcial e escudo ou duas armas marciais; 5 azagaias ou qualquer arma simples corpo-a-corpo; pacote do sacerdote ou do explorador; cota de malha e símbolo sagrado",
    caster: "half", atributoConjuracao: "carisma",
    subclasse: { nivel: 3, opcoes: ["Juramento da Devoção", "Juramento dos Antigos", "Juramento da Vingança"] },
    ataquePadrao: { nome: "Espada Longa", ability: "forca", dano: "1d8 cortante" },
  },
  {
    nome: "Patrulheiro", resumo: "Caçador das terras selvagens, ótimo com arco e em rastreamento.",
    dadoVida: 10, salvas: ["forca", "destreza"], atributoPrincipal: ["destreza", "sabedoria"],
    pericias: { escolher: 3, opcoes: ["LidarAnimais", "Atletismo", "Intuicao", "Investigacao", "Natureza", "Percepcao", "Furtividade", "Sobrevivencia"] },
    armaduras: ["leves", "médias", "escudos"], armas: ["simples", "marciais"],
    equipamento: "Armadura escamada ou de couro; duas espadas curtas ou duas armas simples corpo-a-corpo; pacote do masmorreiro ou do explorador; arco longo e aljava com 20 flechas",
    caster: "half", atributoConjuracao: "sabedoria",
    subclasse: { nivel: 3, opcoes: ["Caçador", "Mestre das Feras"] },
    ataquePadrao: { nome: "Arco Longo", ability: "destreza", dano: "1d8 perfurante" },
  },
];

export interface BackgroundDef {
  nome: string;
  pericias: string[];
  idiomasOuFerramentas: string;
  equipamento: string;
  caracteristica: string;
  moedas: { po: number };
}

export const BACKGROUNDS: BackgroundDef[] = [
  { nome: "Acólito", pericias: ["Intuicao", "Religiao"], idiomasOuFerramentas: "Dois idiomas à sua escolha", equipamento: "Símbolo sagrado, livro de orações, 5 varetas de incenso, vestes, conjunto de roupas comuns", caracteristica: "Abrigo dos Fiéis", moedas: { po: 15 } },
  { nome: "Artesão da Guilda", pericias: ["Intuicao", "Persuasao"], idiomasOuFerramentas: "Um tipo de ferramentas de artesão, um idioma", equipamento: "Ferramentas de artesão, carta de apresentação da guilda, roupas de viajante", caracteristica: "Membro da Guilda", moedas: { po: 15 } },
  { nome: "Artista", pericias: ["Acrobacia", "Atuacao"], idiomasOuFerramentas: "Kit de disfarces, um instrumento musical", equipamento: "Instrumento musical, presente de um admirador, traje", caracteristica: "Pelo Clamor do Público", moedas: { po: 15 } },
  { nome: "Charlatão", pericias: ["Enganacao", "Prestidigitacao"], idiomasOuFerramentas: "Kit de disfarces, kit de falsificação", equipamento: "Conjunto de roupas finas, kit de disfarces, ferramentas para uma trapaça favorita", caracteristica: "Identidade Falsa", moedas: { po: 15 } },
  { nome: "Criminoso", pericias: ["Enganacao", "Furtividade"], idiomasOuFerramentas: "Um conjunto de jogos, ferramentas de ladrão", equipamento: "Pé-de-cabra, roupas comuns escuras com capuz, bolsa", caracteristica: "Contato Criminoso", moedas: { po: 15 } },
  { nome: "Eremita", pericias: ["Medicina", "Religiao"], idiomasOuFerramentas: "Kit do herbalista, um idioma", equipamento: "Estojo de pergaminhos com anotações, manta de inverno, roupas comuns, kit do herbalista", caracteristica: "Descoberta", moedas: { po: 5 } },
  { nome: "Forasteiro", pericias: ["Atletismo", "Sobrevivencia"], idiomasOuFerramentas: "Um instrumento musical, um idioma", equipamento: "Cajado, armadilha de caça, troféu de um animal, roupas de viajante", caracteristica: "Andarilho", moedas: { po: 10 } },
  { nome: "Herói do Povo", pericias: ["LidarAnimais", "Sobrevivencia"], idiomasOuFerramentas: "Um tipo de ferramentas de artesão, veículos terrestres", equipamento: "Ferramentas de artesão, pá, panela de ferro, roupas comuns", caracteristica: "Hospitalidade Rústica", moedas: { po: 10 } },
  { nome: "Marinheiro", pericias: ["Atletismo", "Percepcao"], idiomasOuFerramentas: "Ferramentas de navegador, veículos aquáticos", equipamento: "Cassetete, corda de seda (15m), berloque da sorte, roupas comuns", caracteristica: "Passagem em um Navio", moedas: { po: 10 } },
  { nome: "Nobre", pericias: ["Historia", "Persuasao"], idiomasOuFerramentas: "Um conjunto de jogos, um idioma", equipamento: "Conjunto de roupas finas, anel de sinete, pergaminho de linhagem", caracteristica: "Posição Privilegiada", moedas: { po: 25 } },
  { nome: "Órfão", pericias: ["Furtividade", "Prestidigitacao"], idiomasOuFerramentas: "Kit de disfarces, ferramentas de ladrão", equipamento: "Faca pequena, mapa da cidade, rato de estimação, lembrança dos pais, roupas comuns", caracteristica: "Segredos da Cidade", moedas: { po: 10 } },
  { nome: "Sábio", pericias: ["Arcanismo", "Historia"], idiomasOuFerramentas: "Dois idiomas", equipamento: "Garrafa de tinta, pena, faca pequena, carta de colega falecido, roupas comuns", caracteristica: "Pesquisador", moedas: { po: 10 } },
  { nome: "Soldado", pericias: ["Atletismo", "Intimidacao"], idiomasOuFerramentas: "Um conjunto de jogos, veículos terrestres", equipamento: "Insígnia, troféu de inimigo morto, baralho ou dados, roupas comuns", caracteristica: "Patente Militar", moedas: { po: 10 } },
];

// Proficiency bonus por nível (1-20)
export const PROF_BONUS = [0, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 6, 6, 6, 6];

// Spell slots tables
// Full caster (Bardo, Clérigo, Druida, Feiticeiro, Mago)
export const FULL_CASTER_SLOTS: number[][] = [
  [],
  [2, 0, 0, 0, 0, 0, 0, 0, 0],
  [3, 0, 0, 0, 0, 0, 0, 0, 0],
  [4, 2, 0, 0, 0, 0, 0, 0, 0],
  [4, 3, 0, 0, 0, 0, 0, 0, 0],
  [4, 3, 2, 0, 0, 0, 0, 0, 0],
  [4, 3, 3, 0, 0, 0, 0, 0, 0],
  [4, 3, 3, 1, 0, 0, 0, 0, 0],
  [4, 3, 3, 2, 0, 0, 0, 0, 0],
  [4, 3, 3, 3, 1, 0, 0, 0, 0],
  [4, 3, 3, 3, 2, 0, 0, 0, 0],
  [4, 3, 3, 3, 2, 1, 0, 0, 0],
  [4, 3, 3, 3, 2, 1, 0, 0, 0],
  [4, 3, 3, 3, 2, 1, 1, 0, 0],
  [4, 3, 3, 3, 2, 1, 1, 0, 0],
  [4, 3, 3, 3, 2, 1, 1, 1, 0],
  [4, 3, 3, 3, 2, 1, 1, 1, 0],
  [4, 3, 3, 3, 2, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 2, 1, 1],
];

// Half caster (Paladino, Patrulheiro) - começa nível 2
export const HALF_CASTER_SLOTS: number[][] = [
  [], [],
  [2, 0, 0, 0, 0],
  [3, 0, 0, 0, 0],
  [3, 0, 0, 0, 0],
  [4, 2, 0, 0, 0],
  [4, 2, 0, 0, 0],
  [4, 3, 0, 0, 0],
  [4, 3, 0, 0, 0],
  [4, 3, 2, 0, 0],
  [4, 3, 2, 0, 0],
  [4, 3, 3, 0, 0],
  [4, 3, 3, 0, 0],
  [4, 3, 3, 1, 0],
  [4, 3, 3, 1, 0],
  [4, 3, 3, 2, 0],
  [4, 3, 3, 2, 0],
  [4, 3, 3, 3, 1],
  [4, 3, 3, 3, 1],
  [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2],
];

// Warlock: nível do espaço e quantidade
export const WARLOCK_SLOTS: { nivelEspaco: number; quantidade: number }[] = [
  { nivelEspaco: 0, quantidade: 0 },
  { nivelEspaco: 1, quantidade: 1 },
  { nivelEspaco: 1, quantidade: 2 },
  { nivelEspaco: 2, quantidade: 2 },
  { nivelEspaco: 2, quantidade: 2 },
  { nivelEspaco: 3, quantidade: 2 },
  { nivelEspaco: 3, quantidade: 2 },
  { nivelEspaco: 4, quantidade: 2 },
  { nivelEspaco: 4, quantidade: 2 },
  { nivelEspaco: 5, quantidade: 2 },
  { nivelEspaco: 5, quantidade: 2 },
  { nivelEspaco: 5, quantidade: 3 },
  { nivelEspaco: 5, quantidade: 3 },
  { nivelEspaco: 5, quantidade: 3 },
  { nivelEspaco: 5, quantidade: 3 },
  { nivelEspaco: 5, quantidade: 3 },
  { nivelEspaco: 5, quantidade: 3 },
  { nivelEspaco: 5, quantidade: 4 },
  { nivelEspaco: 5, quantidade: 4 },
  { nivelEspaco: 5, quantidade: 4 },
  { nivelEspaco: 5, quantidade: 4 },
];

// Truques conhecidos por classe. Ladino e Guerreiro só contam com subclasse conjuradora.
export const CANTRIPS_KNOWN: Record<string, number[]> = {
  Bardo:      [0, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
  Clérigo:    [0, 3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
  Druida:     [0, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
  Feiticeiro: [0, 4, 4, 4, 5, 5, 5, 5, 5, 5, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6],
  Mago:       [0, 3, 3, 3, 4, 4, 4, 4, 4, 4, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5],
  Bruxo:      [0, 2, 2, 2, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
  Ladino:     [0, 0, 0, 3, 3, 3, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4],
  Guerreiro:  [0, 0, 0, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
};

// Magias conhecidas por nível (classes que preparam magias não entram aqui)
const SPELLS_KNOWN: Record<string, number[]> = {
  Bardo:       [0, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 15, 16, 18, 19, 19, 20, 22, 22, 22],
  Feiticeiro:  [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15],
  Bruxo:       [0, 2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15],
  Patrulheiro: [0, 0, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11],
  Ladino:      [0, 0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13],
  Guerreiro:   [0, 0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13],
};

/** Quantas magias sugerir para a ficha: conhecidas, do grimório (mago) ou preparadas. */
export function spellLimit(classe: string, nivel: number, mod: number): number {
  if (classe === "Mago") return 6 + 2 * (nivel - 1);
  return SPELLS_KNOWN[classe]?.[nivel] ?? Math.max(1, (classe === "Paladino" ? Math.floor(nivel / 2) : nivel) + mod);
}

/** Conjuração efetiva no nível, incluindo subclasses conjuradoras. null = não conjura. */
export function spellcasting(cls: ClassDef, subclasse: string | undefined, nivel: number) {
  const third = CASTER_SUBCLASSES.includes(subclasse ?? "");
  const caster = third ? "third" : cls.caster;
  const ability: Ability | undefined = third ? "inteligencia" : cls.atributoConjuracao;
  if (caster === "none" || !ability) return null;

  let espacos: number[];
  if (caster === "warlock") {
    const w = WARLOCK_SLOTS[nivel];
    espacos = Array.from({ length: w.nivelEspaco }, (_, i) => (i + 1 === w.nivelEspaco ? w.quantidade : 0));
  } else if (caster === "half") espacos = HALF_CASTER_SLOTS[nivel];
  else espacos = FULL_CASTER_SLOTS[third ? (nivel >= 3 ? Math.ceil(nivel / 3) : 0) : nivel];

  const truques = CANTRIPS_KNOWN[cls.nome]?.[nivel] ?? 0;
  const maxNivel = espacos.reduce((max, q, i) => (q > 0 ? i + 1 : max), 0);
  return truques || maxNivel ? { ability, truques, espacos, maxNivel } : null;
}

/** Pontos de Aumento no Valor de Habilidade ganhos até o nível (2 por aumento). */
export function asiPoints(classe: string, nivel: number): number {
  const niveis = [4, 8, 12, 16, 19];
  if (classe === "Guerreiro") niveis.push(6, 14);
  if (classe === "Ladino") niveis.push(10);
  return niveis.filter((n) => n <= nivel).length * 2;
}

export const skillLabel = (key: string) => SKILLS.find((s) => s.key === key)?.label ?? key;

export const formatBonus = (bonus: Partial<Record<Ability, number>>) =>
  Object.entries(bonus).map(([k, v]) => `${ABILITY_LABEL[k as Ability]} +${v}`).join(", ");

// Características de classe por nível (subclasse e aumentos de atributo ficam de fora)
export const CLASS_FEATURES: Record<ClassDef["nome"], [number, string][]> = {
  "Bárbaro": [[1, "Fúria"], [1, "Defesa sem Armadura"], [2, "Ataque Descuidado"], [2, "Sentido de Perigo"], [5, "Ataque Extra"], [5, "Movimento Rápido"], [7, "Instinto Selvagem"], [9, "Crítico Brutal"], [11, "Fúria Implacável"], [15, "Fúria Persistente"], [18, "Força Indomável"], [20, "Campeão Primitivo"]],
  "Bardo": [[1, "Conjuração"], [1, "Inspiração de Bardo"], [2, "Versatilidade"], [2, "Canção de Descanso"], [3, "Especialização"], [5, "Fonte de Inspiração"], [6, "Canção de Proteção"], [10, "Segredos Mágicos"], [20, "Inspiração Superior"]],
  "Bruxo": [[1, "Magia de Pacto"], [2, "Invocações Místicas"], [3, "Dádiva do Pacto"], [11, "Arcana Mística (6º círculo)"], [13, "Arcana Mística (7º círculo)"], [15, "Arcana Mística (8º círculo)"], [17, "Arcana Mística (9º círculo)"], [20, "Mestre Místico"]],
  "Clérigo": [[1, "Conjuração"], [2, "Canalizar Divindade: Expulsar Mortos-Vivos"], [5, "Destruir Mortos-Vivos"], [10, "Intervenção Divina"]],
  "Druida": [[1, "Conjuração"], [1, "Druídico"], [2, "Forma Selvagem"], [18, "Corpo Atemporal"], [18, "Magias da Besta"], [20, "Arquidruida"]],
  "Feiticeiro": [[1, "Conjuração"], [2, "Fonte de Magia (pontos de feitiçaria)"], [3, "Metamagia"], [20, "Restauração Mística"]],
  "Guerreiro": [[1, "Estilo de Luta"], [1, "Retomar o Fôlego"], [2, "Surto de Ação"], [5, "Ataque Extra"], [9, "Indomável"], [11, "Ataque Extra (3 ataques)"], [20, "Ataque Extra (4 ataques)"]],
  "Ladino": [[1, "Especialização"], [1, "Ataque Furtivo"], [1, "Gíria de Ladrão"], [2, "Ação Ardilosa"], [5, "Esquiva Sobrenatural"], [7, "Evasão"], [11, "Talento Confiável"], [14, "Sentido Cego"], [15, "Mente Escorregadia"], [18, "Elusivo"], [20, "Golpe de Sorte"]],
  "Mago": [[1, "Conjuração"], [1, "Recuperação Arcana"], [18, "Dominar Magia"], [20, "Assinatura Mágica"]],
  "Monge": [[1, "Defesa sem Armadura"], [1, "Artes Marciais"], [2, "Ki"], [2, "Movimento sem Armadura"], [3, "Defletir Projéteis"], [4, "Queda Lenta"], [5, "Ataque Extra"], [5, "Ataque Atordoante"], [6, "Golpes de Ki"], [7, "Evasão"], [7, "Mente Tranquila"], [10, "Pureza Corporal"], [13, "Idiomas do Sol e da Lua"], [14, "Alma de Diamante"], [15, "Corpo Atemporal"], [18, "Corpo Vazio"], [20, "Auto Aperfeiçoamento"]],
  "Paladino": [[1, "Sentido Divino"], [1, "Cura pelas Mãos"], [2, "Estilo de Luta"], [2, "Conjuração"], [2, "Destruição Divina"], [3, "Saúde Divina"], [5, "Ataque Extra"], [6, "Aura de Proteção"], [10, "Aura de Coragem"], [11, "Destruição Divina Aprimorada"], [14, "Toque Purificador"]],
  "Patrulheiro": [[1, "Inimigo Favorito"], [1, "Explorador Natural"], [2, "Estilo de Luta"], [2, "Conjuração"], [3, "Prontidão Primitiva"], [5, "Ataque Extra"], [8, "Pés Rápidos"], [10, "Mimetismo"], [14, "Desaparecer"], [18, "Sentidos Selvagens"], [20, "Matador de Inimigos"]],
};

// Slug de cada classe nas URLs /classes/$classe
export const CLASS_SLUG = {
  "Bárbaro": "barbaro",
  "Bardo": "bardo",
  "Bruxo": "bruxo",
  "Clérigo": "clerigo",
  "Druida": "druida",
  "Feiticeiro": "feiticeiro",
  "Guerreiro": "guerreiro",
  "Ladino": "ladino",
  "Mago": "mago",
  "Monge": "monge",
  "Paladino": "paladino",
  "Patrulheiro": "patrulheiro",
};

export const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];

// Point buy cost
export const POINT_BUY_COST: Record<number, number> = {
  8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9,
};
