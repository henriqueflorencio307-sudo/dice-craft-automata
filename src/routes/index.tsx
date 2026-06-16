import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import {
  ABILITIES, ABILITY_LABEL, ALIGNMENTS, RACES, CLASSES, BACKGROUNDS,
  STANDARD_ARRAY, POINT_BUY_COST, CANTRIPS_KNOWN, CLASS_API_SLUG, FULL_CASTER_SLOTS, HALF_CASTER_SLOTS, WARLOCK_SLOTS,
  CASTER_SUBCLASSES,
} from "@/lib/dnd/data";
import type { Ability } from "@/lib/dnd/types";
import { buildCharacterSheet, type BuildInput } from "@/lib/dnd/builder";
import { fetchSpellsForClass, type ApiSpell } from "@/lib/dnd/spells";
import { fillSheet } from "@/lib/fillSheet/fillSheet";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Mythrune — Gerador de Personagem D&D 5e Automático" },
      { name: "description", content: "Crie personagens de D&D 5e em minutos: escolha raça, classe e antecedente, e baixe a ficha pronta em PDF seguindo as regras do Livro do Jogador." },
      { property: "og:title", content: "Mythrune — Gerador de Personagem D&D 5e" },
      { property: "og:description", content: "Crie personagens de D&D 5e automaticamente e exporte a ficha pronta para jogar." },
      { property: "og:url", content: "https://dice-craft-automata.lovable.app/" },
    ],
    links: [{ rel: "canonical", href: "https://dice-craft-automata.lovable.app/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "Mythrune — Gerador de Personagem D&D 5e",
          applicationCategory: "GameApplication",
          operatingSystem: "Web",
          inLanguage: "pt-BR",
          offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
        }),
      },
    ],
  }),
  component: Wizard,
});

type Method = "pointbuy" | "array" | "roll";

const initialAttrs = (): Record<Ability, number> => ({
  forca: 8, destreza: 8, constituicao: 8, inteligencia: 8, sabedoria: 8, carisma: 8,
});

function rolar4d6() {
  const rolls = Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 6));
  rolls.sort((a, b) => a - b);
  return rolls[1] + rolls[2] + rolls[3];
}

function Wizard() {
  const [step, setStep] = useState(0);

  // Identidade
  const [nomePersonagem, setNomePersonagem] = useState("");
  const [nomeJogador, setNomeJogador] = useState("");
  const [alinhamento, setAlinhamento] = useState(ALIGNMENTS[4]);
  const [nivel, setNivel] = useState(1);

  // Raça
  const [racaNome, setRacaNome] = useState("");
  const [subracaNome, setSubracaNome] = useState<string | undefined>();
  const race = RACES.find(r => r.nome === racaNome);

  // Classe
  const [classeNome, setClasseNome] = useState("");
  const [subclasseNome, setSubclasseNome] = useState<string | undefined>();
  const cls = CLASSES.find(c => c.nome === classeNome);

  // Antecedente
  const [antecedenteNome, setAntecedenteNome] = useState("");

  // Atributos
  const [method, setMethod] = useState<Method>("array");
  const [attrs, setAttrs] = useState<Record<Ability, number>>(initialAttrs);
  const [arrayAssign, setArrayAssign] = useState<Record<Ability, number | "">>({
    forca: "", destreza: "", constituicao: "", inteligencia: "", sabedoria: "", carisma: "",
  });

  // Perícias
  const [pericias, setPericias] = useState<string[]>([]);

  // Magias
  const [truques, setTruques] = useState<string[]>([]);
  const [magias, setMagias] = useState<{ nome: string; nivel: number }[]>([]);
  const [spellList, setSpellList] = useState<ApiSpell[]>([]);
  const [loadingSpells, setLoadingSpells] = useState(false);

  // Aparência / backstory
  const [idade, setIdade] = useState("");
  const [altura, setAltura] = useState("");
  const [peso, setPeso] = useState("");
  const [corOlhos, setCorOlhos] = useState("");
  const [corPele, setCorPele] = useState("");
  const [corCabelo, setCorCabelo] = useState("");
  const [aparencia, setAparencia] = useState("");
  const [historia, setHistoria] = useState("");
  const [tracos, setTracos] = useState("");
  const [ideais, setIdeais] = useState("");
  const [vinculos, setVinculos] = useState("");
  const [fraquezas, setFraquezas] = useState("");

  // Reset dependentes
  useEffect(() => { setSubracaNome(undefined); }, [racaNome]);
  useEffect(() => { setSubclasseNome(undefined); setPericias([]); setTruques([]); setMagias([]); }, [classeNome]);

  // Buscar magias da API quando classe é caster
  useEffect(() => {
    if (!cls || (cls.caster === "none" && !CASTER_SUBCLASSES.includes(subclasseNome ?? ""))) { setSpellList([]); return; }
    const slug = CLASS_API_SLUG[cls.nome];
    if (!slug) return;
    setLoadingSpells(true);
    fetchSpellsForClass(slug, subclasseNome).then(list => {
      setSpellList(list);
    }).finally(() => setLoadingSpells(false));
  }, [cls, subclasseNome]);

  // Pontos restantes do point buy
  const pointsUsed = useMemo(
    () => ABILITIES.reduce((sum, a) => sum + (POINT_BUY_COST[attrs[a]] ?? 99), 0),
    [attrs],
  );
  const pointsLeft = 27 - pointsUsed;

  // Validações por etapa
  const canNext = () => {
    if (step === 0) return nomePersonagem.trim().length > 0 && nivel >= 1 && nivel <= 20;
    if (step === 1) return !!racaNome && (!race?.subracas || !!subracaNome);
    if (step === 2) return !!classeNome && (nivel < (cls?.subclasse.nivel ?? 99) || !!subclasseNome);
    if (step === 3) return !!antecedenteNome;
    if (step === 4) {
      if (method === "pointbuy") return pointsLeft === 0;
      if (method === "array") {
        const used = Object.values(arrayAssign).filter(v => v !== "") as number[];
        return used.length === 6 && new Set(used).size === 6;
      }
      return ABILITIES.every(a => attrs[a] >= 3 && attrs[a] <= 18);
    }
    if (step === 5) return pericias.length === (cls?.pericias.escolher ?? 0);
    return true;
  };

  const totalSteps = 8; // 0..7
  const isCaster = (cls && cls.caster !== "none") || CASTER_SUBCLASSES.includes(subclasseNome ?? "");

  const finalAttrs = useMemo<Record<Ability, number>>(() => {
    if (method === "array") {
      const out = initialAttrs();
      ABILITIES.forEach(a => { const v = arrayAssign[a]; if (v !== "") out[a] = v as number; });
      return out;
    }
    return attrs;
  }, [method, attrs, arrayAssign]);

  async function handleDownload() {
    const sheet = buildCharacterSheet({
      nomePersonagem, nomeJogador, alinhamento, nivel,
      racaNome, subracaNome,
      classeNome, subclasseNome,
      antecedenteNome,
      atributos: finalAttrs,
      periciasEscolhidas: pericias,
      truques,
      magiasConhecidas: magias,
      idade, altura, peso, corOlhos, corPele, corCabelo,
      aparencia, historia,
      tracosPersonalidade: tracos, ideais, vinculos, fraquezas,
    });

    try {
      const response = await fetch('/ficha-dnd.pdf');
      const pdfBytes = await response.arrayBuffer();
      
      const outputBytes = await fillSheet(pdfBytes, sheet);

      const blob = new Blob([outputBytes as unknown as Uint8Array<ArrayBuffer>], {
        type: "application/pdf",
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${nomePersonagem.replace(/\s+/g, "_") || "ficha"}.pdf`;
      a.click();
      
      URL.revokeObjectURL(url);
    } catch(e) {
      console.error(new Error("Erro ao buscar o PDF"))
    }
  }

  const { resolvedTheme, setTheme } = useTheme();

  const stepLabels = ["Identidade", "Raça", "Classe", "Antecedente", "Atributos", "Perícias", isCaster ? "Magias" : "Detalhes", "Download"];
  const progressPct = Math.round(((step + 1) / totalSteps) * 100);

  const buildSummary = [
    { label: "Raça", value: subracaNome || racaNome || "—" },
    { label: "Classe", value: subclasseNome ? `${classeNome} (${subclasseNome})` : classeNome || "—" },
    { label: "Nível", value: String(nivel) },
    { label: "Antecedente", value: antecedenteNome || "—" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row items-center justify-between mb-4 md:mb-8 gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-amber-600 rounded-lg flex items-center justify-center shadow-[0_0_20px_rgba(217,119,6,0.35)]">
              <svg className="w-9 h-9 text-slate-950" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L4.5 20.29L5.21 21L12 18L18.79 21L19.5 20.29L12 2Z" />
              </svg>
            </div>
            <div>
              <div className="flex justify-between">
                <h1 className="text-3xl font-bold tracking-tight" style={{ fontFamily: "'Cinzel', serif" }}>MYTHRUNE</h1>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
                  aria-label="Alternar tema"
                  className="md:hidden"
                >
                  {resolvedTheme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </Button>
              </div>
              <p className="text-xs text-amber-600 dark:text-amber-500 uppercase tracking-widest font-semibold">Forja de Personagens D&amp;D 5e</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center md:text-right max-w-sm hidden sm:block">
              <h2 className="text-lg font-semibold">Forje sua lenda</h2>
              <p className="text-sm text-muted-foreground">O gerador 5e mais rápido para a sua próxima campanha.</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              aria-label="Alternar tema"
              className="hidden md:block"
            >
              {resolvedTheme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
          </div>
        </header>

        {/* Top Banner Ad */}
        {/* <div className="hidden md:flex flex-col items-center pb-4 px-4">
          <span className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Publicidade</span>
          <div
            data-ad-slot="leaderboard-728x90"
            className="w-[728px] h-[90px] bg-muted/40 border border-border rounded flex items-center justify-center text-muted-foreground text-sm"
          >
            728 x 90
          </div>
        </div> */}

        {/* Top Banner Ad */}
        {/* <div className="flex md:hidden hidden flex-col items-center pb-4 px-4">
          <span className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Publicidade</span>
          <div
            data-ad-slot="leaderboard-728x90"
            className="w-[300px] h-[300px] bg-muted/40 border border-border rounded flex items-center justify-center text-muted-foreground text-sm"
          >
            300 x 300
          </div>
        </div> */}

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <main className="lg:col-span-8">
            <div className="bg-card border border-border rounded-xl overflow-hidden shadow-2xl">
              {/* Wizard Progress */}
              <div className="flex border-b border-border bg-muted/30 overflow-x-auto">
                {stepLabels.map((label, i) => (
                  <button
                    key={label}
                    onClick={() => i < step && setStep(i)}
                    className={`flex-1 min-w-[80px] py-3 text-center border-b-2 transition-colors ${
                      i === step
                        ? "border-amber-500"
                        : i < step
                        ? "border-transparent opacity-70 hover:opacity-100 cursor-pointer"
                        : "border-transparent opacity-40 cursor-default"
                    }`}
                  >
                    <span className={`block text-[10px] font-bold uppercase tracking-wider ${i === step ? "text-amber-600 dark:text-amber-500" : "text-muted-foreground"}`}>
                      Passo {i + 1}
                    </span>
                    <span className={`text-xs font-semibold ${i === step ? "text-foreground" : ""}`}>{label}</span>
                  </button>
                ))}
              </div>

              <div className="p-6 md:p-8 space-y-6">
                <h3 className="text-2xl font-bold" style={{ fontFamily: "'Cinzel', serif" }}>
                  {stepLabels[step]}
                </h3>

            {step === 0 && (
              <div className="grid gap-4">
                <div>
                  <Label htmlFor="nome">Nome do personagem *</Label>
                  <Input id="nome" value={nomePersonagem} onChange={e => setNomePersonagem(e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="jogador">Nome do jogador</Label>
                  <Input id="jogador" value={nomeJogador} onChange={e => setNomeJogador(e.target.value)} />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Nível (1-20)</Label>
                    <Input type="number" min={1} max={20} value={nivel} onChange={e => setNivel(Math.max(1, Math.min(20, Number(e.target.value) || 1)))} />
                  </div>
                  <div>
                    <Label>Alinhamento</Label>
                    <Select value={alinhamento} onValueChange={setAlinhamento}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {ALIGNMENTS.map(a => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="grid gap-4">
                <div>
                  <Label>Raça</Label>
                  <Select value={racaNome} onValueChange={setRacaNome}>
                    <SelectTrigger><SelectValue placeholder="Escolha uma raça" /></SelectTrigger>
                    <SelectContent>
                      {RACES.map(r => <SelectItem key={r.nome} value={r.nome}>{r.nome}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                {race?.subracas && (
                  <div>
                    <Label>Subraça</Label>
                    <Select value={subracaNome ?? ""} onValueChange={setSubracaNome}>
                      <SelectTrigger><SelectValue placeholder="Escolha uma subraça" /></SelectTrigger>
                      <SelectContent>
                        {race.subracas.map(s => <SelectItem key={s.nome} value={s.nome}>{s.nome}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                {race && (
                  <div className="text-sm text-muted-foreground space-y-1 p-3 rounded-md bg-muted">
                    <div><strong>Bônus:</strong> {Object.entries(race.bonus).map(([k, v]) => `${ABILITY_LABEL[k as Ability]} +${v}`).join(", ") || "—"}</div>
                    <div><strong>Deslocamento:</strong> {race.deslocamento}m</div>
                    <div><strong>Idiomas:</strong> {race.idiomas.join(", ")}</div>
                    <div><strong>Traços:</strong> {race.tracos.join("; ")}</div>
                  </div>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-4">
                <div>
                  <Label>Classe</Label>
                  <Select value={classeNome} onValueChange={setClasseNome}>
                    <SelectTrigger><SelectValue placeholder="Escolha uma classe" /></SelectTrigger>
                    <SelectContent>
                      {CLASSES.map(c => <SelectItem key={c.nome} value={c.nome}>{c.nome}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                {cls && nivel >= cls.subclasse.nivel && (
                  <div>
                    <Label>Subclasse (disponível a partir do nível {cls.subclasse.nivel})</Label>
                    <Select value={subclasseNome ?? ""} onValueChange={setSubclasseNome}>
                      <SelectTrigger><SelectValue placeholder="Escolha uma subclasse" /></SelectTrigger>
                      <SelectContent>
                        {cls.subclasse.opcoes.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                {cls && (
                  <div className="text-sm text-muted-foreground space-y-1 p-3 rounded-md bg-muted">
                    <div><strong>Dado de Vida:</strong> d{cls.dadoVida}</div>
                    <div><strong>Atributo principal:</strong> {cls.atributoPrincipal.map(a => ABILITY_LABEL[a]).join(" ou ")}</div>
                    <div><strong>Salvaguardas:</strong> {cls.salvas.map(a => ABILITY_LABEL[a]).join(", ")}</div>
                    <div><strong>Armaduras:</strong> {cls.armaduras.join(", ") || "nenhuma"}</div>
                    <div><strong>Armas:</strong> {cls.armas.join(", ")}</div>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="grid gap-4">
                <div>
                  <Label>Antecedente</Label>
                  <Select value={antecedenteNome} onValueChange={setAntecedenteNome}>
                    <SelectTrigger><SelectValue placeholder="Escolha um antecedente" /></SelectTrigger>
                    <SelectContent>
                      {BACKGROUNDS.map(b => <SelectItem key={b.nome} value={b.nome}>{b.nome}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                {antecedenteNome && (() => {
                  const b = BACKGROUNDS.find(x => x.nome === antecedenteNome)!;
                  return (
                    <div className="text-sm text-muted-foreground space-y-1 p-3 rounded-md bg-muted">
                      <div><strong>Perícias:</strong> {b.pericias.join(", ")}</div>
                      <div><strong>Idiomas/Ferramentas:</strong> {b.idiomasOuFerramentas}</div>
                      <div><strong>Equipamento:</strong> {b.equipamento}</div>
                      <div><strong>Característica:</strong> {b.caracteristica}</div>
                    </div>
                  );
                })()}
              </div>
            )}

            {step === 4 && (
              <div className="grid gap-4">
                <div>
                  <Label>Método de geração</Label>
                  <Select value={method} onValueChange={(v) => setMethod(v as Method)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="array">Array padrão (15, 14, 13, 12, 10, 8)</SelectItem>
                      <SelectItem value="pointbuy">Compra de pontos (27 pts, valor 8-15)</SelectItem>
                      <SelectItem value="roll">Rolar 4d6 (descarta o menor)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {method === "pointbuy" && (
                  <div className="space-y-2">
                    <div className="text-sm">Pontos restantes: <Badge variant={pointsLeft === 0 ? "default" : "secondary"}>{pointsLeft}</Badge></div>
                    {ABILITIES.map(a => (
                      <div key={a} className="flex items-center gap-3">
                        <Label className="w-32">{ABILITY_LABEL[a]}</Label>
                        <Input type="number" min={8} max={15} value={attrs[a]}
                          onChange={e => setAttrs({ ...attrs, [a]: Math.max(8, Math.min(15, Number(e.target.value) || 8)) })}
                          className="w-24" />
                        <span className="text-sm text-muted-foreground">custo: {POINT_BUY_COST[attrs[a]] ?? "—"}</span>
                      </div>
                    ))}
                  </div>
                )}

                {method === "array" && (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">Atribua cada valor a um atributo diferente.</p>
                    {ABILITIES.map(a => (
                      <div key={a} className="flex items-center gap-3">
                        <Label className="w-32">{ABILITY_LABEL[a]}</Label>
                        <Select value={String(arrayAssign[a] || "")} onValueChange={(v) => setArrayAssign({ ...arrayAssign, [a]: Number(v) })}>
                          <SelectTrigger className="w-32"><SelectValue placeholder="—" /></SelectTrigger>
                          <SelectContent>
                            {STANDARD_ARRAY.map(v => {
                              const used = Object.entries(arrayAssign).some(([k, val]) => k !== a && val === v);
                              return <SelectItem key={v} value={String(v)} disabled={used}>{v}</SelectItem>;
                            })}
                          </SelectContent>
                        </Select>
                      </div>
                    ))}
                  </div>
                )}

                {method === "roll" && (
                  <div className="space-y-2">
                    <Button type="button" variant="secondary" onClick={() => {
                      const next = initialAttrs();
                      ABILITIES.forEach(a => { next[a] = rolar4d6(); });
                      setAttrs(next);
                    }}>Rolar 4d6 para todos</Button>
                    {ABILITIES.map(a => (
                      <div key={a} className="flex items-center gap-3">
                        <Label className="w-32">{ABILITY_LABEL[a]}</Label>
                        <Input type="number" min={3} max={18} value={attrs[a]}
                          onChange={e => setAttrs({ ...attrs, [a]: Number(e.target.value) || 0 })}
                          className="w-24" />
                      </div>
                    ))}
                  </div>
                )}

                {race && (
                  <div className="text-xs text-muted-foreground p-3 rounded-md bg-muted">
                    Bônus raciais serão aplicados automaticamente: {Object.entries(race.bonus).map(([k, v]) => `${ABILITY_LABEL[k as Ability]} +${v}`).join(", ") || "—"}
                  </div>
                )}
              </div>
            )}

            {step === 5 && cls && (
              <div className="space-y-3">
                <p className="text-sm text-muted-foreground">Escolha {cls.pericias.escolher} perícia(s) da sua classe. As perícias do antecedente são aplicadas automaticamente.</p>
                <div className="grid grid-cols-2 gap-2">
                  {cls.pericias.opcoes.map(opt => {
                    const checked = pericias.includes(opt);
                    return (
                      <label key={opt} className="flex items-center gap-2 p-2 rounded-md border cursor-pointer hover:bg-accent">
                        <Checkbox checked={checked} onCheckedChange={(c) => {
                          if (c) {
                            if (pericias.length < cls.pericias.escolher) setPericias([...pericias, opt]);
                          } else {
                            setPericias(pericias.filter(p => p !== opt));
                          }
                        }} />
                        <span className="text-sm">{opt}</span>
                      </label>
                    );
                  })}
                </div>
                <div className="text-xs text-muted-foreground">Selecionadas: {pericias.length} / {cls.pericias.escolher}</div>
              </div>
            )}

            {step === 6 && isCaster && cls && (() => {
              const cantripsKnown = CANTRIPS_KNOWN[cls.nome]?.[nivel] ?? 0;
              // Nível máximo de magia disponível
              let maxLvl = 0;
              if (cls.caster === "full") {
                const row = FULL_CASTER_SLOTS[nivel] || [];
                row.forEach((q, i) => { if (q > 0) maxLvl = i + 1; });
              } else if (cls.caster === "half") {
                const row = HALF_CASTER_SLOTS[nivel] || [];
                row.forEach((q, i) => { if (q > 0) maxLvl = i + 1; });
              } else if (cls.caster === "warlock") {
                maxLvl = WARLOCK_SLOTS[nivel].nivelEspaco;
              }
              const cantrips = spellList.filter(s => s.level === 0);
              const leveled = spellList.filter(s => s.level >= 1 && s.level <= maxLvl);
              return (
                <div className="space-y-4">
                  {loadingSpells && <div className="text-sm text-muted-foreground">Carregando magias da API…</div>}
                  <div>
                    <p className="text-sm font-medium mb-1">Truques ({truques.length}/{cantripsKnown})</p>
                    <p className="text-xs text-muted-foreground mb-2">Selecione livremente {cantripsKnown} truques para seu personagem.</p>
                    <div className="max-h-48 overflow-auto border rounded-md p-2 grid grid-cols-2 gap-1">
                      {cantrips.map(s => {
                        const checked = truques.includes(s.name);
                        return (
                          <label key={s.index} className="flex items-center gap-2 text-sm">
                            <Checkbox checked={checked} onCheckedChange={(c) => {
                              if (c) { if (truques.length < cantripsKnown) setTruques([...truques, s.name]); }
                              else setTruques(truques.filter(t => t !== s.name));
                            }} />
                            {s.name}
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {maxLvl > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-1">Magias (níveis 1-{maxLvl})</p>
                      <p className="text-xs text-muted-foreground mb-2">Selecione livremente — o limite exato depende da regra da classe.</p>
                      <div className="max-h-72 overflow-auto border rounded-md p-2 space-y-1">
                        {leveled.map(s => {
                          const checked = magias.some(m => m.nome === s.name);
                          return (
                            <label key={s.index} className="flex items-center gap-2 text-sm">
                              <Checkbox checked={checked} onCheckedChange={(c) => {
                                if (c) setMagias([...magias, { nome: s.name, nivel: s.level }]);
                                else setMagias(magias.filter(m => m.nome !== s.name));
                              }} />
                              <span className="flex-1">{s.name}</span>
                              <Badge variant="outline">N{s.level}</Badge>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {step === 6 && !isCaster && (
              <p className="text-sm text-muted-foreground">Essa classe não usa magias. Avance para os detalhes finais.</p>
            )}

            {step === 7 && (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">Tudo abaixo é opcional. Quando terminar, baixe o JSON da ficha.</p>
                <div className="grid grid-cols-3 gap-3">
                  <div><Label>Idade</Label><Input value={idade} onChange={e => setIdade(e.target.value)} /></div>
                  <div><Label>Altura</Label><Input value={altura} onChange={e => setAltura(e.target.value)} /></div>
                  <div><Label>Peso</Label><Input value={peso} onChange={e => setPeso(e.target.value)} /></div>
                  <div><Label>Olhos</Label><Input value={corOlhos} onChange={e => setCorOlhos(e.target.value)} /></div>
                  <div><Label>Pele</Label><Input value={corPele} onChange={e => setCorPele(e.target.value)} /></div>
                  <div><Label>Cabelo</Label><Input value={corCabelo} onChange={e => setCorCabelo(e.target.value)} /></div>
                </div>
                <div><Label>Aparência</Label><Textarea rows={2} value={aparencia} onChange={e => setAparencia(e.target.value)} /></div>
                <div><Label>História</Label><Textarea rows={3} value={historia} onChange={e => setHistoria(e.target.value)} /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Personalidade</Label><Textarea rows={2} value={tracos} onChange={e => setTracos(e.target.value)} /></div>
                  <div><Label>Ideais</Label><Textarea rows={2} value={ideais} onChange={e => setIdeais(e.target.value)} /></div>
                  <div><Label>Vínculos</Label><Textarea rows={2} value={vinculos} onChange={e => setVinculos(e.target.value)} /></div>
                  <div><Label>Fraquezas</Label><Textarea rows={2} value={fraquezas} onChange={e => setFraquezas(e.target.value)} /></div>
                </div>
              </div>
            )}

                <div className="flex justify-between pt-4 border-t border-border">
                  <Button variant="outline" disabled={step === 0} onClick={() => setStep(s => s - 1)}>Voltar</Button>
                  {step < totalSteps - 1 ? (
                    <Button
                      disabled={!canNext()}
                      onClick={() => setStep(s => s + 1)}
                      className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold uppercase tracking-wide shadow-[0_4px_0_rgba(180,83,9,1)] active:translate-y-[2px] active:shadow-none"
                    >
                      Próximo passo
                    </Button>
                  ) : (
                    <Button
                      onClick={handleDownload}
                      className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold uppercase tracking-wide shadow-[0_4px_0_rgba(180,83,9,1)] active:translate-y-[2px] active:shadow-none"
                    >
                      Baixar ficha
                    </Button>
                  )}
                </div>

                {/* In-Content Ad */}
                {/* <div
                  data-ad-slot="in-content-rectangle"
                  className="bg-muted/30 border border-dashed border-border rounded-lg p-4 flex flex-col items-center"
                >
                  <span className="text-[9px] text-muted-foreground uppercase tracking-widest mb-2">Conteúdo patrocinado</span>
                  <div className="w-full h-20 flex items-center justify-center text-muted-foreground text-sm italic">
                    Espaço publicitário
                  </div>
                </div> */}
              </div>
            </div>
          </main>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Sidebar Ad */}
            {/* <div className="flex flex-col items-center">
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Publicidade</span>
              <div
                data-ad-slot="sidebar-300x250"
                className="w-[300px] h-[250px] bg-muted/40 border border-border rounded flex items-center justify-center text-muted-foreground text-sm"
              >
                300 x 250
              </div>
            </div> */}

            {/* Build Summary */}
            <div className="bg-card border border-border rounded-xl p-6 shadow-xl">
              <h4 className="text-sm font-bold text-amber-600 dark:text-amber-500 uppercase tracking-wider mb-4 border-b border-border pb-2">
                Build atual
              </h4>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between gap-2">
                  <span className="text-muted-foreground">Nome</span>
                  <span className="font-medium text-right truncate">{nomePersonagem || "—"}</span>
                </div>
                {buildSummary.map(s => (
                  <div key={s.label} className="flex justify-between gap-2">
                    <span className="text-muted-foreground">{s.label}</span>
                    <span className="font-medium text-right truncate">{s.value}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6">
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-amber-600 transition-all" style={{ width: `${progressPct}%` }} />
                </div>
                <span className="text-[10px] text-muted-foreground mt-2 block">
                  Progresso: {progressPct}%
                </span>
              </div>
            </div>

            {/* Promo */}
            {/* <div className="bg-gradient-to-br from-indigo-900/30 to-card border border-indigo-500/30 rounded-xl p-6 hidden">
              <h4 className="font-bold mb-2">Mythrune Pro</h4>
              <p className="text-xs text-muted-foreground mb-4">
                Exporte PDF, salve múltiplos personagens e remova anúncios.
              </p>
              <Button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase">
                Em breve
              </Button>
            </div> */}

            {/* Secondary Ad */}
            {/* <div className="flex flex-col items-center">
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Publicidade</span>
              <div
                data-ad-slot="sidebar-300x600"
                className="w-[300px] h-[300px] bg-muted/40 border border-border rounded flex items-center justify-center text-muted-foreground text-sm"
              >
                300 x 300
              </div>
            </div> */}
          </aside>
        </div>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-border text-center text-xs text-muted-foreground">
          <p style={{ fontFamily: "'Cinzel', serif" }} className="text-base mb-2">MYTHRUNE</p>
          <p>Conteúdo de regras © Wizards of the Coast. Esta ferramenta não é afiliada à WotC.</p>
          <p className="mt-1">Construído para jogadores, mestres e aventureiros. © {new Date().getFullYear()} Mythrune.</p>
        </footer>
      </div>
    </div>
  );
}

