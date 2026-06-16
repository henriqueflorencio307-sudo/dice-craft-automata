/**
 * dnd-filler — Preenchedor de ficha D&D 5e (PT-BR)
 *
 * Uso:
 *   npx ts-node fillSheet.ts <personagem.json> [saida.pdf]
 *   npx ts-node fillSheet.ts --exemplo           → gera exemplo.json + ficha-exemplo.pdf
 *
 * O script:
 *  1. Lê o JSON do personagem
 *  2. Calcula automaticamente modificadores de atributo, bônus de proficiência,
 *     salvaguardas e perícias se não fornecidos
 *  3. Preenche todos os campos mapeados no PDF
 *  4. Mantém o PDF editável (campos não são achatados)
 */

import { PDFDocument, PDFCheckBox, PDFTextField } from "pdf-lib";
import { CharacterSheet, FIELD_MAP, SPELL_LEVEL_MAP, CANTRIP_FIELDS, PdfField } from "./fieldMap";

// ─── Helpers D&D 5e ───────────────────────────────────────────────────────────

/** Calcula o modificador de um atributo (regra padrão 5e). */
function mod(valor: number): number {
  return Math.floor((valor - 10) / 2);
}

/** Formata modificador com sinal: +2, -1, +0 */
function fmtMod(m: number): string {
  return m >= 0 ? `+${m}` : `${m}`;
}

/**
 * Bônus de proficiência por nível (5e).
 * Nível 1-4 → +2, 5-8 → +3, 9-12 → +4, 13-16 → +5, 17-20 → +6
 */
function profBonus(nivel: number): number {
  return Math.ceil(nivel / 4) + 1;
}

// ─── Auto-cálculo ─────────────────────────────────────────────────────────────

/**
 * Completa campos que o usuário deixou em branco mas podem ser derivados.
 * Não sobrescreve valores já fornecidos.
 */
function autoComplete(char: CharacterSheet): CharacterSheet {
  const c = { ...char };

  // Extrai nível da string "Guerreiro 3" ou "3"
  let nivel = 1;
  if (c.classeENivel) {
    const match = String(c.classeENivel).match(/(\d+)/);
    if (match) nivel = parseInt(match[1]);
  }

  const prof = profBonus(nivel);
  if (!c.bonusProficiencia) c.bonusProficiencia = `+${prof}`;

  // Modificadores de atributo
  const attrs: Array<[keyof CharacterSheet, keyof CharacterSheet]> = [
    ["forca", "forcaMod"],
    ["destreza", "destrezaMod"],
    ["constituicao", "constituicaoMod"],
    ["inteligencia", "inteligenciaMod"],
    ["sabedoria", "sabedoriaMod"],
    ["carisma", "carismaMod"],
  ];

  const mods: Record<string, number> = {};
  for (const [attrKey, modKey] of attrs) {
    const val = Number(c[attrKey]);
    if (!isNaN(val) && val > 0) {
      const m = mod(val);
      mods[String(attrKey)] = m;
      if (!c[modKey]) (c as Record<string, unknown>)[String(modKey)] = fmtMod(m);
    }
  }

  // Salvaguardas (apenas se o atributo existe e a proficiência não foi marcada)
  const salvMap: Array<[string, keyof CharacterSheet, keyof CharacterSheet]> = [
    ["forca", "salvForca", "profSalvForca"],
    ["destreza", "salvDestreza", "profSalvDestreza"],
    ["constituicao", "salvConstituicao", "profSalvConstituicao"],
    ["inteligencia", "salvInteligencia", "profSalvInteligencia"],
    ["sabedoria", "salvSabedoria", "profSalvSabedoria"],
    ["carisma", "salvCarisma", "profSalvCarisma"],
  ];

  for (const [attrName, salvKey, profKey] of salvMap) {
    if (mods[attrName] !== undefined && !c[salvKey]) {
      const bonus = c[profKey] ? mods[attrName] + prof : mods[attrName];
      (c as Record<string, unknown>)[String(salvKey)] = fmtMod(bonus);
    }
  }

  // Perícias — atributo base de cada uma
  const skillMap: Array<[keyof CharacterSheet, string, keyof CharacterSheet]> = [
    ["perAcrobacia", "destreza", "profAcrobacia"],
    ["perArcanismo", "inteligencia", "profArcanismo"],
    ["perAtletismo", "forca", "profAtletismo"],
    ["perAtuacao", "carisma", "profAtuacao"],
    ["perEnganacao", "carisma", "profEnganacao"],
    ["perFurtividade", "destreza", "profFurtividade"],
    ["perHistoria", "inteligencia", "profHistoria"],
    ["perIntimidacao", "carisma", "profIntimidacao"],
    ["perIntuicao", "sabedoria", "profIntuicao"],
    ["perInvestigacao", "inteligencia", "profInvestigacao"],
    ["perLidarAnimais", "sabedoria", "profLidarAnimais"],
    ["perMedicina", "sabedoria", "profMedicina"],
    ["perNatureza", "inteligencia", "profNatureza"],
    ["perPercepcao", "sabedoria", "profPercepcao"],
    ["perPersuasao", "carisma", "profPersuasao"],
    ["perPrestidigitacao", "destreza", "profPrestidigitacao"],
    ["perReligiao", "inteligencia", "profReligiao"],
    ["perSobrevivencia", "sabedoria", "profSobrevivencia"],
  ];

  for (const [skillKey, attrName, profKey] of skillMap) {
    if (mods[attrName] !== undefined && !c[skillKey]) {
      const bonus = c[profKey] ? mods[attrName] + prof : mods[attrName];
      (c as Record<string, unknown>)[String(skillKey)] = fmtMod(bonus);
    }
  }

  // Sabedoria Passiva = 10 + mod Sabedoria (+ 5 se prof em Percepção)
  if (!c.sabedoriaPassiva && mods["sabedoria"] !== undefined) {
    const base = 10 + mods["sabedoria"];
    c.sabedoriaPassiva = c.profPercepcao ? base + prof : base;
  }

  // Espelha nome na página 2 se não preenchido
  if (!c.nomePersonagem2 && c.nomePersonagem) {
    c.nomePersonagem2 = c.nomePersonagem;
  }

  return c;
}

// ─── Preenchimento do PDF ─────────────────────────────────────────────────────

// Campos de texto livre que precisam de fonte menor
const SMALL_FONT_FIELDS = new Set([
  "Campo de Texto1",
  "Campo de Texto2",
  "Campo de Texto3",
  "Campo de Texto4",
  "Campo de Texto5",
  "Campo de Texto6",
  "Campo de Texto7",
  "Campo de Texto14",
  "Campo de Texto15",
  "Campo de Texto16",
  "Campo de Texto17",
  "Campo de Texto209",
]);

async function setField(
  form: ReturnType<PDFDocument["getForm"]>,
  fieldName: string,
  value: string | boolean,
) {
  try {
    const field = form.getField(fieldName);
    if (typeof value === "boolean") {
      if (field instanceof PDFCheckBox) {
        value ? field.check() : field.uncheck();
      }
    } else {
      if (field instanceof PDFTextField) {
        if (SMALL_FONT_FIELDS.has(fieldName)) field.setFontSize(8);
        field.setText(value);
      }
    }
  } catch {
    if (process.env.DEBUG) console.warn(`  [aviso] Campo não encontrado: ${fieldName}`);
  }
}

export async function fillSheet(
  pdfBytes: ArrayBuffer,
  characterData: CharacterSheet,
): Promise<Uint8Array<ArrayBufferLike>> {
  if (!pdfBytes) {
    throw new Error(`PDF template não encontrado`);
  }

  console.log("📄 Carregando template...");
  const pdf = await PDFDocument.load(pdfBytes);
  const form = pdf.getForm();

  console.log("🧮 Calculando campos derivados...");
  const char = autoComplete(characterData);

  console.log("✍️  Preenchendo campos...");

  // ── Campos simples via FIELD_MAP ─────────────────────────────────────────
  for (const [key, mapping] of Object.entries(FIELD_MAP)) {
    const value = (char as Record<string, unknown>)[key];
    if (value === undefined || value === null) continue;

    // Arrays tratados separadamente (magias, truques, checkboxes múltiplos)
    if (Array.isArray(mapping)) {
      // Caso especial: salvaguarda morte (Array<PdfField>, valor numérico)
      if (typeof value === "number") {
        const fields = mapping as PdfField[];
        for (let i = 0; i < fields.length; i++) {
          await setField(form, fields[i].field, i < value);
        }
      }
      // Caso especial: truques (Array<PdfField>, valor string[])
      else if (Array.isArray(value)) {
        const fields = mapping as PdfField[];
        for (let i = 0; i < Math.min(fields.length, value.length); i++) {
          await setField(form, fields[i].field, String(value[i]));
        }
      }
      continue;
    }

    // Campo único
    const pdfField = mapping as PdfField;
    if (pdfField.type === "checkbox") {
      await setField(form, pdfField.field, Boolean(value));
    } else {
      await setField(form, pdfField.field, String(value));
    }
  }

  // ── Truques ──────────────────────────────────────────────────────────────
  if (char.truques) {
    for (let i = 0; i < Math.min(CANTRIP_FIELDS.length, char.truques.length); i++) {
      await setField(form, CANTRIP_FIELDS[i], char.truques[i]);
    }
  }

  // ── Magias por nível ─────────────────────────────────────────────────────
  for (let lvl = 1; lvl <= 9; lvl++) {
    const key = `magia${lvl}Lista` as keyof CharacterSheet;
    const spells = char[key] as Array<{ nome: string; prepared?: boolean }> | undefined;
    const spellMap = SPELL_LEVEL_MAP[lvl];
    if (!spellMap) continue;

    // Espaços
    const totalKey = `magia${lvl}TotalEspacos` as keyof CharacterSheet;
    const usadosKey = `magia${lvl}EspacosUsados` as keyof CharacterSheet;
    if (char[totalKey]) await setField(form, spellMap.totalEspacos, String(char[totalKey]));
    if (char[usadosKey]) await setField(form, spellMap.espacosUsados, String(char[usadosKey]));

    // Lista de magias
    if (spells) {
      for (let i = 0; i < Math.min(spellMap.linhas.length, spells.length); i++) {
        await setField(form, spellMap.linhas[i], spells[i].nome);
        if (spells[i].prepared !== undefined && spellMap.checkboxes[i]) {
          await setField(form, spellMap.checkboxes[i], !!spells[i].prepared);
        }
      }
    }
  }

  console.log("💾 Salvando...");

  const outputBytes = await pdf.save();
  
  return outputBytes
}

// ─── Exemplo de personagem ────────────────────────────────────────────────────

function gerarExemplo(): CharacterSheet {
  return {
    // Identidade
    nomePersonagem: "Aldric Ferroforte",
    classeENivel: "Guerreiro 5",
    antecedente: "Soldado",
    nomeJogador: "Jogador",
    raca: "Humano",
    alinhamento: "Leal e Bom",
    pontosExperiencia: 6500,

    // Atributos (modificadores calculados automaticamente)
    forca: 18,
    destreza: 14,
    constituicao: 16,
    inteligencia: 10,
    sabedoria: 12,
    carisma: 8,

    // Combate
    classeArmadura: 17,
    deslocamento: 9, // metros (5e BR: 9m)
    pontosVidaMaximos: 52,
    pontosVidaAtuais: 52,
    dadoVida: "5d10",
    salvaguardaMorteSucessos: 0,
    salvaguardaMorteFalhas: 0,

    // Proficiências de salvaguarda
    profSalvForca: true,
    profSalvConstituicao: true,

    // Proficiências de perícia
    profAtletismo: true,
    profIntimidacao: true,
    profHistoria: true,
    profPercepcao: true,

    // Ataques
    ataque1Nome: "Espada Longa +1",
    ataque1Bonus: "+8",
    ataque1DanoTipo: "1d8+5 / Cortante",
    ataque2Nome: "Arco Longo",
    ataque2Bonus: "+5",
    ataque2DanoTipo: "1d8+2 / Perfurante",
    ataque3Nome: "Ataque Extra",
    ataque3Bonus: "+8",
    ataque3DanoTipo: "1d8+5 / Cortante",

    // Moedas
    moedaPC: 0,
    moedaPP: 50,
    moedaPE: 0,
    moedaPO: 120,
    moedaPL: 5,

    // Traços
    tracosPersonalidade: "Sou direto e honesto. Prefiro a ação às palavras.",
    ideais: "Proteção: Defendo os fracos e inocentes acima de tudo.",
    vinculos: "Devo lealdade eterna à minha ordem militar.",
    fraquezas: "Tenho dificuldade em confiar em pessoas que não provaram seu valor.",

    // Texto livre
    outrosProficienciasIdiomas: "Armaduras: todas | Armas: todas\nIdiomas: Comum, Élfico",
    equipamento:
      "Cota de malha +1, escudo, espada longa +1, arco longo, 20 flechas, mochila de aventureiro",
    caracteristicasTalentos:
      "Ataque Extra (2 ataques por ação)\nAção Surpreendente\nEstilo de Combate: Defesa (+1 CA com armadura)\nSegundo Fôlego (1d10+5)\nAcção Adicional\nFeitiço de nível 0: Mão Mágica",

    // Página 2
    idade: 32,
    altura: "1,85m",
    peso: "95kg",
    corOlhos: "Azul-aço",
    corPele: "Bronzeada",
    corCabelo: "Castanho",
    historiaPersonagem:
      "Nascido em uma família de ferreiros, Aldric sempre foi atraído pela arte da guerra. Aos 16 anos se alistou na Guarda Real de Neverwinter...",
  };
}
