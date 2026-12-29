import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/use-theme";

export function SiteLayout({ children }: { children: ReactNode }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
        <header className="flex items-center justify-between gap-4 mb-6 md:mb-8">
          <Link to="/" className="flex items-center gap-3">
            <span className="size-11 shrink-0 bg-amber-600 rounded-lg flex items-center justify-center">
              <svg className="size-7 text-slate-950" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 2L4.5 20.29L5.21 21L12 18L18.79 21L19.5 20.29L12 2Z" />
              </svg>
            </span>
            <span className="font-display text-xl sm:text-2xl font-bold tracking-tight">MYTHRUNE</span>
          </Link>
          <nav aria-label="Principal" className="flex items-center gap-3 sm:gap-5 text-sm font-medium">
            <Link to="/" hash="classes" className="hover:underline underline-offset-4">Classes</Link>
            <Link to="/racas" className="hover:underline underline-offset-4">Raças</Link>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              aria-label="Alternar tema claro/escuro"
            >
              <Sun className="size-5 hidden dark:block" />
              <Moon className="size-5 dark:hidden" />
            </Button>
          </nav>
        </header>

        {children}

        <footer className="mt-16 pt-8 border-t border-border text-center text-xs text-muted-foreground space-y-2">
          <p className="font-display text-base text-foreground">MYTHRUNE</p>
          <p className="max-w-3xl mx-auto">
            Mythrune é um conteúdo de fã não oficial, permitido pela Política de Conteúdo de Fãs. Não aprovado nem
            endossado pela Wizards. Partes dos materiais usados são propriedade da Wizards of the Coast. ©Wizards of
            the Coast LLC.
          </p>
          <p className="max-w-3xl mx-auto">
            Inclui material do{" "}
            <a className="underline" href="https://dnd.wizards.com/resources/systems-reference-document">
              System Reference Document 5.1
            </a>{" "}
            (Wizards of the Coast LLC), licenciado sob{" "}
            <a className="underline" href="https://creativecommons.org/licenses/by/4.0/legalcode">CC BY 4.0</a>, traduzido e adaptado.
          </p>
          <p><Link to="/privacidade" className="underline">Política de privacidade</Link></p>
        </footer>
      </div>
    </div>
  );
}
