// Domínio público do site. Canonical, sitemap, robots e Open Graph saem daqui:
// ao publicar em outro domínio, troque só esta linha.
export const SITE_URL = "https://dice-craft-automata.lovable.app";

export const ADSENSE_CLIENT = "ca-pub-6641669376224020";

// IDs dos blocos de anúncio criados no painel do AdSense. Vazio = espaço não aparece.
export const AD_SLOTS = { topo: "", conteudo: "", lateral: "" };

export const CTA_CLASS =
  "bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold uppercase tracking-wide shadow-[0_4px_0_rgba(180,83,9,1)] active:translate-y-0.5 active:shadow-none";

/** Meta tags e canonical de uma página. */
export function seo({ title, description, path }: { title: string; description: string; path: string }) {
  const url = SITE_URL + path;
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
