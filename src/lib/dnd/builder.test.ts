import { readFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { expect, test } from "vitest";
import { buildCharacterSheet, type BuildInput } from "./builder";
import { CLASSES, asiPoints, spellLimit, spellcasting } from "./data";
import { EMPTY_DRAFT, deriveDraft, type Draft } from "./draft";
import { sugerirMagias } from "./presets";
import { personagemAleatorio } from "./random";
import { fillSheet } from "../fillSheet/fillSheet";
import { SPELL_LEVEL_MAP } from "../fillSheet/fieldMap";

const base: BuildInput = {
  nomePersonagem: "Teste", alinhamento: "Neutro", nivel: 1,
  racaNome: "Humano", classeNome: "Guerreiro", antecedenteNome: "Eremita",
  atributos: { forca: 15, destreza: 14, constituicao: 13, inteligencia: 12, sabedoria: 10, carisma: 8 },
  periciasEscolhidas: [], truques: [], magiasConhecidas: [],
};
const ficha = (x: Partial<BuildInput>) => buildCharacterSheet({ ...base, ...x });

test("raça dá perícia, deslocamento e PV", () => {
  const elfo = ficha({ racaNome: "Elfo", subracaNome: "Elfo da Floresta" });
  expect(elfo.profPercepcao).toBe(true);
  expect(elfo.deslocamento).toBe("10,5m");
  // d10 no nível 1, 6 nos seguintes, CON 15 (+2) e +1 por nível da Colina
  expect(ficha({ racaNome: "Anão", subracaNome: "Anão da Colina", nivel: 3 }).pontosVidaMaximos).toBe(10 + 6 * 2 + 2 * 3 + 3);
});

test("truque de ataque não soma modificador e escala com o nível", () => {
  expect(ficha({ classeNome: "Mago" }).ataque1DanoTipo).toBe("1d10 fogo");
  expect(ficha({ classeNome: "Mago", nivel: 5 }).ataque1DanoTipo).toBe("2d10 fogo");
  expect(ficha({ classeNome: "Bruxo", nivel: 5 }).ataque1DanoTipo).toBe("2x 1d10 energia");
  expect(ficha({}).ataque1DanoTipo).toBe("1d8+3 cortante");
});

test("subclasses conjuradoras têm espaços e truques", () => {
  const ladino = CLASSES.find((c) => c.nome === "Ladino")!;
  expect(spellcasting(ladino, "Ladrão", 3)).toBeNull();
  expect(spellcasting(ladino, "Trapaceiro Arcano", 7)).toMatchObject({ truques: 3, maxNivel: 2 });
  expect(spellcasting(CLASSES.find((c) => c.nome === "Paladino")!, undefined, 1)).toBeNull();
  expect(asiPoints("Guerreiro", 8)).toBe(6);
});

const completo: Draft = {
  ...EMPTY_DRAFT, step: 7, nomePersonagem: "Teste", nivel: 5,
  racaNome: "Humano", classeNome: "Mago", subclasseNome: "Evocação", antecedenteNome: "Acólito",
  arrayAssign: base.atributos, periciasEscolhidas: ["Arcanismo", "Historia"],
  truques: ["Luz"], magiasConhecidas: [{ nome: "Bola de Fogo", nivel: 3 }, { nome: "Sono", nivel: 1 }],
};

test("escolhas que deixam de valer são descartadas", () => {
  expect(deriveDraft(completo).completo).toBe(true);
  const rebaixado = deriveDraft({ ...completo, nivel: 1 });
  expect(rebaixado.input.subclasseNome).toBeUndefined();
  expect(rebaixado.input.magiasConhecidas.map((m) => m.nome)).toEqual(["Sono"]);
  // o Sábio já dá Arcanismo e História: volta para o passo de perícias
  const sabio = deriveDraft({ ...completo, antecedenteNome: "Sábio" });
  expect(sabio.steps[sabio.step].id).toBe("pericias");
});

test("PDF recebe espaços no círculo certo e aceita emoji no nome", async () => {
  const sheet = ficha({ classeNome: "Mago", nivel: 3, nomePersonagem: "Zé 🐉", aparencia: "Alto" });
  const pdf = await PDFDocument.load(await fillSheet(new Uint8Array(readFileSync("public/ficha-dnd.pdf")).buffer, sheet));
  const texto = (n: string) => pdf.getForm().getTextField(n).getText();
  expect(texto("Campo de Texto0")?.trim()).toBe("Zé");
  expect([texto("Campo de Texto104"), texto("Campo de Texto105"), texto("Campo de Texto92")]).toEqual(["4", "2", undefined]);
  expect(texto("Aparencia")).toBe("Alto");
});

test("seleção pronta respeita o limite de toda classe e nível, sem repetir", () => {
  for (const cls of CLASSES) for (const sub of cls.subclasse.opcoes) for (let nivel = 1; nivel <= 20; nivel++) {
    const magia = spellcasting(cls, sub, nivel);
    if (!magia) continue;
    const s = sugerirMagias(cls, sub, nivel, 3, { truques: [], magias: [] });
    const onde = `${cls.nome} ${nivel}`;
    expect(s.truques.length, onde).toBe(magia.truques);
    expect(s.magiasConhecidas.length, onde).toBe(magia.maxNivel ? spellLimit(cls.nome, nivel, 3) : 0);
    expect(new Set(s.magiasConhecidas.map((m) => m.nome)).size, onde).toBe(s.magiasConhecidas.length);
    for (let c = 1; c <= 9; c++) {
      const n = s.magiasConhecidas.filter((m) => m.nivel === c).length;
      expect(n, onde).toBeLessThanOrEqual(c <= magia.maxNivel ? SPELL_LEVEL_MAP[c].linhas.length : 0);
    }
  }
});

test("seleção pronta do mago 15 tem 34 magias e mantém as escolhas do jogador", () => {
  const mago = CLASSES.find((c) => c.nome === "Mago")!;
  const s = sugerirMagias(mago, "Evocação", 15, 5, { truques: [], magias: [{ nome: "Alarme", nivel: 1 }] });
  expect(s.magiasConhecidas).toHaveLength(34);
  expect(s.magiasConhecidas[0].nome).toBe("Alarme");
  expect([1, 2, 3, 4, 5, 6, 7, 8].map((c) => s.magiasConhecidas.filter((m) => m.nivel === c).length)).toEqual([8, 4, 4, 4, 4, 4, 4, 2]);
});

test("personagem aleatório é sempre completo e válido", () => {
  for (let nivel = 1; nivel <= 20; nivel++) for (let i = 0; i < 40; i++) {
    const d = personagemAleatorio(nivel, "Ana");
    const p = deriveDraft(d);
    const onde = JSON.stringify(d);
    expect(p.completo, onde).toBe(true);
    expect([d.nivel, d.nomeJogador]).toEqual([nivel, "Ana"]);
    expect(p.pontosAsi, onde).toBe(0);
    // os maiores valores vão para os atributos principais
    const principais = p.cls!.atributoPrincipal;
    expect(principais.map((a) => d.arrayAssign[a]), onde).toEqual([15, 14].slice(0, principais.length));
    expect(p.input.periciasEscolhidas, onde).toHaveLength(p.cls!.pericias.escolher + (p.meioElfo ? 2 : 0));
    expect(p.input.truques, onde).toHaveLength(p.magia?.truques ?? 0);
    if (p.magia?.maxNivel) {
      const mod = Math.floor((p.finais[p.magia.ability] - 10) / 2);
      expect(p.input.magiasConhecidas, onde).toHaveLength(spellLimit(d.classeNome, nivel, mod));
    }
    expect(p.steps[p.step].id).toBe("final");
    expect(() => buildCharacterSheet(p.input)).not.toThrow();
  }
});
