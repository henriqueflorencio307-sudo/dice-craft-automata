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

/** Maior fonte (8 a 5) em que o texto livre cabe na caixa. */
function fitFontSize(field: PDFTextField, text: string): number {
  const { width, height } = field.acroField.getWidgets()[0].getRectangle();
  for (const size of [8, 7, 6]) {
    const porLinha = width / (size * 0.5);
    const linhas = text.split("\n").reduce((n, l) => n + Math.max(1, Math.ceil(l.length / porLinha)), 0);
    if (linhas * size * 1.2 <= height) return size;
  }
  return 5;
}

const SPELL_LINES = new Set([...CANTRIP_FIELDS, ...Object.values(SPELL_LEVEL_MAP).flatMap((m) => m.linhas)]);

// A fonte padrão do PDF só aceita WinAnsi: um emoji no nome derrubaria o arquivo inteiro.
const toWinAnsi = (s: string) =>
  s.normalize("NFC").replace(/[^\n\x20-\x7E\xA0-\xFF–—‘’“”•…€]/gu, "").replace(/ {2,}/g, " ");

function setField(
  form: ReturnType<PDFDocument["getForm"]>,
  fieldName: string,
  value: string | boolean,
) {
  const field = form.getFieldMaybe(fieldName);
  if (typeof value === "boolean") {
    if (field instanceof PDFCheckBox) {
      if (value) field.check();
      else field.uncheck();
    }
  } else if (field instanceof PDFTextField) {
    const text = toWinAnsi(value);
    if (SMALL_FONT_FIELDS.has(fieldName)) field.setFontSize(fitFontSize(field, text));
    else if (SPELL_LINES.has(fieldName)) field.setFontSize(8);
    field.setText(text);
  }
}

export async function fillSheet(
  pdfBytes: ArrayBuffer,
  characterData: CharacterSheet,
): Promise<Uint8Array<ArrayBufferLike>> {
  if (!pdfBytes) {
    throw new Error(`PDF template não encontrado`);
  }

  const pdf = await PDFDocument.load(pdfBytes);
  const form = pdf.getForm();

  const char = autoComplete(characterData);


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
          setField(form, fields[i].field, i < value);
        }
      }
      continue;
    }

    // Campo único
    const pdfField = mapping as PdfField;
    if (pdfField.type === "checkbox") {
      setField(form, pdfField.field, Boolean(value));
    } else {
      setField(form, pdfField.field, String(value));
    }
  }

  // O quadro "Aparência" do PDF só aceita imagem, então criamos um campo de texto sobre ele
  if (char.aparenciaPersonagem) {
    const field = form.createTextField("Aparencia");
    field.enableMultiline();
    field.addToPage(pdf.getPage(1), { x: 32, y: 440, width: 163, height: 200, borderWidth: 0, borderColor: undefined, backgroundColor: undefined });
    const text = toWinAnsi(char.aparenciaPersonagem);
    field.setFontSize(fitFontSize(field, text));
    field.setText(text);
  }

  // ── Truques ──────────────────────────────────────────────────────────────
  if (char.truques) {
    for (let i = 0; i < Math.min(CANTRIP_FIELDS.length, char.truques.length); i++) {
      setField(form, CANTRIP_FIELDS[i], char.truques[i]);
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
    if (char[totalKey]) setField(form, spellMap.totalEspacos, String(char[totalKey]));
    if (char[usadosKey]) setField(form, spellMap.espacosUsados, String(char[usadosKey]));

    // Lista de magias
    if (spells) {
      for (let i = 0; i < Math.min(spellMap.linhas.length, spells.length); i++) {
        setField(form, spellMap.linhas[i], spells[i].nome);
        if (spells[i].prepared !== undefined && spellMap.checkboxes[i]) {
          setField(form, spellMap.checkboxes[i], !!spells[i].prepared);
        }
      }
    }
  }


  return pdf.save();
}
