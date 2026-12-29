import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AdSlot } from "@/components/ad-slot";
import { SiteLayout } from "@/components/site-layout";
import { Button } from "@/components/ui/button";
import {
  ABILITY_LABEL, CLASSES, CLASS_FEATURES, CLASS_SLUG, PROF_BONUS, asiPoints, skillLabel, spellcasting,
} from "@/lib/dnd/data";
import { CTA_CLASS, SITE_URL, seo } from "@/lib/site";

const porSlug = (slug: string) => CLASSES.find((c) => CLASS_SLUG[c.nome] === slug);

export const Route = createFileRoute("/classes/$classe")({
  loader: ({ params }) => {
    if (!porSlug(params.classe)) throw notFound();
  },
  head: ({ params }) => {
    const cls = porSlug(params.classe);
    if (!cls) return { meta: [{ title: "Classe não encontrada | Mythrune" }, { name: "robots", content: "noindex" }] };
    const path = `/classes/${params.classe}`;
    return {
      ...seo({
        title: `${cls.nome} D&D 5e: ficha, perícias e habilidades | Mythrune`,
        description: `Como montar a ficha de ${cls.nome} em D&D 5e: d${cls.dadoVida} de vida, salvaguardas, perícias, equipamento inicial e tabela de habilidades do nível 1 ao 20.`,
        path,
      }),
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Mythrune", item: `${SITE_URL}/` },
              { "@type": "ListItem", position: 2, name: cls.nome, item: SITE_URL + path },
            ],
          }),
        },
      ],
    };
  },
  component: ClassePage,
});

function ClassePage() {
  const cls = porSlug(Route.useParams().classe);
  if (!cls) return null;

  const niveis = Array.from({ length: 20 }, (_, i) => i + 1);
  const conjura = cls.caster !== "none";
  const detalhes: [string, string][] = [
    ["Dado de vida", `d${cls.dadoVida} (${cls.dadoVida} + CON no nível 1)`],
    ["Atributo principal", cls.atributoPrincipal.map((a) => ABILITY_LABEL[a]).join(" ou ")],
    ["Salvaguardas", cls.salvas.map((a) => ABILITY_LABEL[a]).join(" e ")],
    ["Perícias", `escolha ${cls.pericias.escolher} entre ${cls.pericias.opcoes.map(skillLabel).join(", ")}`],
    ["Armaduras", cls.armaduras.join(", ") || "nenhuma"],
    ["Armas", cls.armas.join(", ")],
    ...(cls.ferramentas ? [["Ferramentas", cls.ferramentas.join(", ")] as [string, string]] : []),
    ["Equipamento inicial", cls.equipamento],
    ...(cls.atributoConjuracao ? [["Atributo de conjuração", ABILITY_LABEL[cls.atributoConjuracao]] as [string, string]] : []),
    [`Subclasses (nível ${cls.subclasse.nivel})`, cls.subclasse.opcoes.join(", ")],
  ];

  return (
    <SiteLayout>
      <main className="space-y-12">
        <div className="max-w-3xl">
          <h1 className="font-display text-3xl sm:text-4xl font-bold">{cls.nome} em D&amp;D 5e</h1>
          <p className="mt-3 text-muted-foreground">{cls.resumo}</p>
          <Button asChild className={`mt-5 ${CTA_CLASS}`}><Link to="/">Criar minha ficha</Link></Button>
        </div>

        <section className="max-w-3xl">
          <h2 className="font-display text-2xl font-bold mb-4">O que vai na ficha</h2>
          <dl className="space-y-3">
            {detalhes.map(([k, v]) => (
              <div key={k} className="sm:flex gap-4">
                <dt className="font-semibold sm:w-56 shrink-0">{k}</dt>
                <dd className="text-muted-foreground">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <AdSlot slot="conteudo" />

        <section>
          <h2 className="font-display text-2xl font-bold mb-4">Tabela de níveis: {cls.nome}</h2>
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted">
                <tr>
                  <th scope="col" className="p-3">Nível</th>
                  <th scope="col" className="p-3">Proficiência</th>
                  <th scope="col" className="p-3 min-w-56">Habilidades</th>
                  {conjura && <th scope="col" className="p-3">Truques</th>}
                  {conjura && <th scope="col" className="p-3 min-w-48">Espaços de magia</th>}
                </tr>
              </thead>
              <tbody>
                {niveis.map((n) => {
                  const magia = spellcasting(cls, undefined, n);
                  const habilidades = CLASS_FEATURES[cls.nome].filter(([nivel]) => nivel === n).map(([, nome]) => nome);
                  if (n === cls.subclasse.nivel) habilidades.push("Escolha da subclasse");
                  if (asiPoints(cls.nome, n) > asiPoints(cls.nome, n - 1)) habilidades.push("Aumento de atributo");
                  return (
                    <tr key={n} className="border-t border-border">
                      <th scope="row" className="p-3">{n}</th>
                      <td className="p-3">+{PROF_BONUS[n]}</td>
                      <td className="p-3">{habilidades.join(", ") || "—"}</td>
                      {conjura && <td className="p-3">{magia?.truques || "—"}</td>}
                      {conjura && (
                        <td className="p-3">
                          {magia?.espacos.map((q, i) => (q ? `${i + 1}º: ${q}` : "")).filter(Boolean).join(" · ") || "—"}
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">As habilidades da subclasse não aparecem na tabela.</p>
        </section>

        <nav aria-label="Outras classes">
          <h2 className="font-display text-xl font-bold mb-3">Outras classes</h2>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {CLASSES.filter((c) => c !== cls).map((c) => (
              <li key={c.nome}><Link to="/classes/$classe" params={{ classe: CLASS_SLUG[c.nome] }} className="underline">{c.nome}</Link></li>
            ))}
          </ul>
        </nav>
      </main>
    </SiteLayout>
  );
}
