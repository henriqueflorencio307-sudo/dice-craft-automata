import { createFileRoute } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site-layout";
import { seo } from "@/lib/site";

export const Route = createFileRoute("/privacidade")({
  head: () =>
    seo({
      title: "Política de privacidade | Mythrune",
      description: "Como o Mythrune trata seus dados: a ficha fica no seu navegador, e o Google AdSense pode usar cookies.",
      path: "/privacidade",
    }),
  component: PrivacidadePage,
});

function PrivacidadePage() {
  return (
    <SiteLayout>
      <main className="max-w-3xl space-y-6">
        <h1 className="font-display text-3xl font-bold">Política de privacidade</h1>
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold">Dados da ficha</h2>
          <p>
            O que você escreve na ficha fica salvo apenas no seu navegador, assim como a preferência de tema. O PDF é
            gerado no seu aparelho. Nada disso é enviado para nós. Para apagar, use “Novo personagem” ou limpe os dados
            do site no navegador.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold">Publicidade e cookies</h2>
          <p>
            O site carrega o Google AdSense. O Google e outros fornecedores terceirizados podem usar cookies para exibir
            anúncios com base nas suas visitas a este e a outros sites, e recebem dados técnicos como endereço IP e
            navegador.
          </p>
          <p>
            Você pode desativar a publicidade personalizada nas{" "}
            <a className="underline" href="https://adssettings.google.com">configurações de anúncios do Google</a> e ler{" "}
            <a className="underline" href="https://policies.google.com/technologies/partner-sites">como o Google usa os dados de sites parceiros</a>.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="font-display text-xl font-bold">Hospedagem</h2>
          <p>O provedor de hospedagem processa dados técnicos de acesso, como o endereço IP, para entregar e proteger o site.</p>
        </section>
      </main>
    </SiteLayout>
  );
}
