import { createFileRoute, Link } from "@tanstack/react-router";
import { AdSlot } from "@/components/ad-slot";
import { SiteLayout } from "@/components/site-layout";
import { Wizard } from "@/components/wizard";
import { CLASSES, CLASS_SLUG } from "@/lib/dnd/data";
import { SITE_URL, seo } from "@/lib/site";

const DESCRICAO =
  "Crie sua ficha de D&D 5e online, grátis e em português: escolha raça, classe, atributos e magias e baixe o PDF preenchido e editável. Sem cadastro.";

const FAQ = [
  {
    q: "O Mythrune é gratuito?",
    a: "Sim. Criar a ficha e baixar o PDF não custa nada e não exige cadastro.",
  },
  {
    q: "Posso editar a ficha depois de baixar?",
    a: "Sim. O PDF continua com os campos editáveis, então você pode atualizar pontos de vida, equipamentos, magias e anotações durante a campanha.",
  },
  {
    q: "O que é calculado automaticamente?",
    a: "Modificadores, bônus de proficiência, salvaguardas, perícias, percepção passiva, pontos de vida, classe de armadura com o equipamento inicial, deslocamento, CD e ataque de magia e espaços de magia por nível.",
  },
  {
    q: "Dá para criar personagens acima do nível 1?",
    a: "Sim, do nível 1 ao 20. Os pontos de vida usam a média do dado de vida e os aumentos de atributo de cada nível podem ser distribuídos no passo Atributos.",
  },
  {
    q: "Quais regras são usadas?",
    a: "As regras da 5ª edição de 2014. As magias da lista são as do SRD 5.1, o conjunto de regras com licença aberta.",
  },
  {
    q: "Minha ficha fica salva?",
    a: "Fica salva no navegador do aparelho em que você a criou. Para guardar vários personagens ou trocar de aparelho, baixe o PDF de cada um.",
  },
];

export const Route = createFileRoute("/")({
  head: () => ({
    ...seo({ title: "Criar Ficha de D&D 5e Online Grátis em PDF | Mythrune", description: DESCRICAO, path: "/" }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify([
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Mythrune",
            url: `${SITE_URL}/`,
            description: DESCRICAO,
            applicationCategory: "GameApplication",
            operatingSystem: "Web",
            inLanguage: "pt-BR",
            offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQ.map(({ q, a }) => ({
              "@type": "Question",
              name: q,
              acceptedAnswer: { "@type": "Answer", text: a },
            })),
          },
        ]),
      },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <SiteLayout>
      <main>
        <div className="mb-6 md:mb-8 max-w-3xl">
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-balance">Crie sua ficha de D&amp;D 5e</h1>
          <p className="mt-2 text-muted-foreground">
            Escolha raça, classe e atributos. As contas são automáticas e a ficha sai em PDF editável, em português.
          </p>
        </div>

        <AdSlot slot="topo" className="mb-6" />
        <Wizard />

        <div className="mt-16 space-y-14">
          <section className="max-w-3xl">
            <h2 className="font-display text-2xl font-bold mb-4">Como criar uma ficha de D&amp;D</h2>
            <ol className="list-decimal pl-5 space-y-2 text-muted-foreground">
              <li>Defina nome, nível e alinhamento do personagem.</li>
              <li>Escolha a <Link to="/racas" className="underline text-foreground">raça</Link>, que dá bônus de atributo, idiomas e traços.</li>
              <li>Escolha a classe, que define pontos de vida, armas, armaduras e magias.</li>
              <li>Escolha o antecedente, a história do personagem antes da aventura.</li>
              <li>Distribua os atributos com valores padrão, compra de pontos ou rolando 4d6.</li>
              <li>Marque as perícias e, se for conjurador, os truques e as magias.</li>
              <li>Escreva os detalhes de personalidade e baixe a ficha em PDF.</li>
            </ol>
          </section>

          <section id="classes" className="scroll-mt-6">
            <h2 className="font-display text-2xl font-bold mb-4">As 12 classes de D&amp;D 5e</h2>
            <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {CLASSES.map((c) => (
                <li key={c.nome}>
                  <Link to="/classes/$classe" params={{ classe: CLASS_SLUG[c.nome] }} className="block h-full rounded-lg border border-border bg-card p-4 hover:border-amber-600">
                    <h3 className="font-semibold">{c.nome}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{c.resumo}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="max-w-3xl">
            <h2 className="font-display text-2xl font-bold mb-4">Perguntas frequentes</h2>
            <div className="space-y-5">
              {FAQ.map(({ q, a }) => (
                <div key={q}>
                  <h3 className="font-semibold">{q}</h3>
                  <p className="text-muted-foreground mt-1">{a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </SiteLayout>
  );
}
