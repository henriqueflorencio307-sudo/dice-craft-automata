import { useEffect } from "react";
import { AD_SLOTS, ADSENSE_CLIENT } from "@/lib/site";

/** Bloco do AdSense. Não renderiza nada enquanto o ID não estiver em AD_SLOTS. */
export function AdSlot({ slot, className = "" }: { slot: keyof typeof AD_SLOTS; className?: string }) {
  const id = AD_SLOTS[slot];

  useEffect(() => {
    if (!id) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      (w.adsbygoogle ??= []).push({});
    } catch {
      // bloqueador de anúncios
    }
  }, [id]);

  if (!id) return null;
  return (
    // altura mínima reservada para o anúncio não empurrar a página ao carregar
    <div className={`min-h-28 text-center ${className}`}>
      <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Publicidade</span>
      <ins
        className="adsbygoogle block"
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={id}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
