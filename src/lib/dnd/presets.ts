import { spellcasting, spellLimit, type ClassDef } from "./data";
import { spellsForClass } from "./spells";
import { SPELL_LEVEL_MAP } from "../fillSheet/fieldMap";

type MagiaEscolhida = { nome: string; nivel: number };

// Ordem de preferência (nome original). Cada classe usa só o que existe na lista dela.
const GERAL = [
  "Fire Bolt", "Eldritch Blast", "Sacred Flame", "Vicious Mockery", "Shillelagh", "Guidance", "Mage Hand", "Minor Illusion", "Light", "Produce Flame", "Prestidigitation", "Ray of Frost", "Druidcraft", "Thaumaturgy", "Spare the Dying", "Shocking Grasp", "Message",
  "Hunter's Mark", "Bless", "Healing Word", "Cure Wounds", "Shield", "Mage Armor", "Magic Missile", "Guiding Bolt", "Hellish Rebuke", "Faerie Fire", "Entangle", "Sleep", "Detect Magic", "Shield of Faith", "Thunderwave", "Charm Person", "Goodberry", "Find Familiar", "Feather Fall", "Command", "Divine Favor", "Heroism", "Burning Hands", "Identify", "Disguise Self", "Sanctuary",
  "Spiritual Weapon", "Pass Without Trace", "Find Steed", "Misty Step", "Aid", "Lesser Restoration", "Moonbeam", "Hold Person", "Invisibility", "Mirror Image", "Scorching Ray", "Suggestion", "Spike Growth", "Web", "Shatter", "Silence", "Heat Metal", "Prayer of Healing", "Branding Smite", "Magic Weapon", "Enhance Ability",
  "Fireball", "Counterspell", "Spirit Guardians", "Revivify", "Conjure Animals", "Hypnotic Pattern", "Fly", "Dispel Magic", "Haste", "Call Lightning", "Mass Healing Word", "Lightning Bolt", "Fear", "Vampiric Touch", "Remove Curse", "Protection From Energy",
  "Polymorph", "Greater Invisibility", "Banishment", "Dimension Door", "Guardian of Faith", "Death Ward", "Freedom of Movement", "Ice Storm", "Wall of Fire", "Stoneskin", "Confusion", "Blight",
  "Wall of Force", "Mass Cure Wounds", "Hold Monster", "Cone of Cold", "Flame Strike", "Greater Restoration", "Raise Dead", "Telekinesis", "Conjure Elemental", "Dominate Person", "Scrying",
  "Heal", "Disintegrate", "Chain Lightning", "Mass Suggestion", "Sunbeam", "Globe of Invulnerability", "Heroes' Feast", "True Seeing", "Blade Barrier",
  "Teleport", "Regenerate", "Fire Storm", "Plane Shift", "Finger of Death", "Forcecage", "Resurrection", "Reverse Gravity", "Delayed Blast Fireball",
  "Holy Aura", "Sunburst", "Maze", "Dominate Monster", "Power Word Stun", "Feeblemind", "Mind Blank", "Earthquake",
  "Wish", "Mass Heal", "Meteor Swarm", "True Polymorph", "Foresight", "Shapechange", "Time Stop", "Power Word Kill",
];

// Subclasses que priorizam certas escolas de magia
const PREFERIDAS: Partial<Record<ClassDef["nome"], string[]>> = {
  Guerreiro: ["Shield", "Magic Missile", "Thunderwave", "Burning Hands", "Alarm", "Scorching Ray", "Shatter", "Darkness", "Arcane Lock", "Fireball", "Counterspell", "Dispel Magic", "Lightning Bolt", "Ice Storm", "Stoneskin"],
  Ladino: ["Disguise Self", "Sleep", "Charm Person", "Silent Image", "Hideous Laughter", "Invisibility", "Mirror Image", "Suggestion", "Hold Person", "Hypnotic Pattern", "Major Image", "Fear", "Greater Invisibility", "Confusion"],
};

/**
 * Completa truques e magias até o limite da classe, mantendo o que o jogador já escolheu.
 * Simula a subida de nível: cada magia nova entra no maior círculo disponível naquele nível.
 */
export function sugerirMagias(
  cls: ClassDef,
  subclasse: string | undefined,
  nivel: number,
  mod: number,
  atuais: { truques: string[]; magias: MagiaEscolhida[] },
): { truques: string[]; magiasConhecidas: MagiaEscolhida[] } {
  const magia = spellcasting(cls, subclasse, nivel);
  if (!magia) return { truques: [], magiasConhecidas: [] };

  const ordem = [...(PREFERIDAS[cls.nome] ?? []), ...GERAL];
  const posicao = (original: string) => {
    const i = ordem.indexOf(original);
    return i === -1 ? ordem.length : i;
  };
  const lista = spellsForClass(cls.nome).sort((a, b) => posicao(a.original) - posicao(b.original));

  const truques = [...atuais.truques];
  for (const t of lista) {
    if (truques.length >= magia.truques) break;
    if (t.nivel === 0 && !truques.includes(t.nome)) truques.push(t.nome);
  }

  const porCirculo = Array<number>(10).fill(0);
  let anterior = 0;
  for (let n = 1; n <= nivel; n++) {
    const max = spellcasting(cls, subclasse, n)?.maxNivel;
    if (!max) continue;
    const total = spellLimit(cls.nome, n, mod);
    porCirculo[max] += total - anterior;
    anterior = total;
  }

  const magias = [...atuais.magias];
  let sobra = 0; // o que não coube num círculo desce para o seguinte
  for (let c = magia.maxNivel; c >= 1; c--) {
    const noCirculo = () => magias.filter((m) => m.nivel === c).length;
    const alvo = Math.min(porCirculo[c] + sobra, SPELL_LEVEL_MAP[c].linhas.length);
    for (const m of lista) {
      if (noCirculo() >= alvo || magias.length >= anterior) break;
      if (m.nivel === c && !magias.some((x) => x.nome === m.nome)) magias.push({ nome: m.nome, nivel: c });
    }
    sobra = Math.max(0, porCirculo[c] + sobra - noCirculo());
  }
  return { truques, magiasConhecidas: magias };
}
