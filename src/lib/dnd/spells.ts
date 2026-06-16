// Busca magias da API dnd5eapi (em inglês) por classe.
// Retorna lista de { index, name, level } pra exibição.

import { CASTER_SUBCLASSES, CLASS_API_SLUG } from "./data";

export interface ApiSpell {
  index: string;
  name: string;
  level: number;
}

const cache = new Map<string, ApiSpell[]>();

export async function fetchSpellsForClass(classSlug: string, subclasse?: string): Promise<ApiSpell[]> {
  if (cache.has(classSlug)) return cache.get(classSlug)!;
  const charClass = CASTER_SUBCLASSES.includes(subclasse ?? "") ? CLASS_API_SLUG["Mago"] : classSlug;
  try {
    const res = await fetch(`https://www.dnd5eapi.co/api/2014/classes/${charClass}/spells`);
    if (!res.ok) throw new Error("api");
    const data = (await res.json()) as { results: { index: string; name: string; level: number }[] };
    const list = data.results.map((s) => ({ index: s.index, name: s.name, level: s.level }));
    cache.set(classSlug, list);
    console.log(list)
    return list;
  } catch {
    return [];
  }
}
