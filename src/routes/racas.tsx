import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site-layout";
import { Button } from "@/components/ui/button";
import { RACES, formatBonus } from "@/lib/dnd/data";
import { CTA_CLASS, seo } from "@/lib/site";

export const Route = createFileRoute("/racas")({
  head: () =>
    seo({
      title: "Raças de D&D 5e: bônus, traços e sub-raças | Mythrune",
      description:
        "As 9 raças de D&D 5e em português: bônus de atributo, deslocamento, idiomas, traços e sub-raças de humanos, elfos, anões, halflings, draconatos, gnomos e mais.",
      path: "/racas",
    }),
  component: RacasPage,
});

const metros = (m: number) => `${String(m).replace(".", ",")} m`;

function RacasPage() {
  return (
    <SiteLayout>
      <main>
        <div className="max-w-3xl">
          <h1 className="font-display text-3xl sm:text-4xl font-bold">Raças de D&amp;D 5e</h1>
          <p className="mt-3 text-muted-foreground">
            A raça define bônus de atributo, deslocamento, idiomas e traços. Combine o bônus com o atributo principal da
            sua classe para começar mais forte.
          </p>
          <Button asChild className={`mt-5 ${CTA_CLASS}`}><Link to="/">Criar minha ficha</Link></Button>
        </div>
        <div className="mt-10 grid md:grid-cols-2 gap-x-10 gap-y-10">
          {RACES.map((r) => (
            <section key={r.nome}>
              <h2 className="font-display text-xl font-bold">{r.nome}</h2>
              <p className="text-muted-foreground mt-1">{r.resumo}</p>
              <dl className="mt-3 text-sm space-y-1">
                <div><dt className="inline font-semibold">Bônus: </dt><dd className="inline">{formatBonus(r.bonus)}</dd></div>
                <div><dt className="inline font-semibold">Deslocamento: </dt><dd className="inline">{metros(r.deslocamento)}</dd></div>
                <div><dt className="inline font-semibold">Idiomas: </dt><dd className="inline">{r.idiomas.join(", ")}</dd></div>
                <div><dt className="inline font-semibold">Traços: </dt><dd className="inline">{r.tracos.join("; ")}</dd></div>
                {r.subracas?.map((s) => (
                  <div key={s.nome}>
                    <dt className="inline font-semibold">{s.nome}: </dt>
                    <dd className="inline">{formatBonus(s.bonus)}; {s.tracos.join("; ")}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </main>
    </SiteLayout>
  );
}
