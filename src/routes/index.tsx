import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/hooks/use-theme";
import {
  ABILITIES, ABILITY_LABEL, ALIGNMENTS, RACES, CLASSES, BACKGROUNDS,
  STANDARD_ARRAY, POINT_BUY_COST, CANTRIPS_KNOWN, CLASS_API_SLUG, FULL_CASTER_SLOTS, HALF_CASTER_SLOTS, WARLOCK_SLOTS,
} from "@/lib/dnd/data";
import type { Ability } from "@/lib/dnd/types";
import { buildCharacterSheet, type BuildInput } from "@/lib/dnd/builder";
import { fetchSpellsForClass, type ApiSpell } from "@/lib/dnd/spells";
import { fillSheet } from "@/lib/fillSheet/fillSheet";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Gerador de Personagem D&D 5e" },
      { name: "description", content: "Crie personagens de D&D 5e automaticamente seguindo as regras do Livro do Jogador e baixe a ficha em JSON." },
      { property: "og:title", content: "Gerador de Personagem D&D 5e" },
      { property: "og:description", content: "Crie personagens de D&D 5e automaticamente e exporte em JSON." },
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
    if (!cls || cls.caster === "none") { setSpellList([]); return; }
    const slug = CLASS_API_SLUG[cls.nome];
    if (!slug) return;
    setLoadingSpells(true);
    fetchSpellsForClass(slug).then(list => {
      setSpellList(list);
      setLoadingSpells(false);
    });
  }, [cls]);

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
  const isCaster = cls && cls.caster !== "none";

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

  return (
    <div className="min-h-screen bg-background py-10 px-4">
      <div className="max-w-3xl mx-auto relative">
        <div className="absolute right-0 top-0 -mt-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            aria-label="Alternar tema"
          >
            {resolvedTheme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </div>
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-foreground">Gerador de Personagem D&amp;D 5e</h1>
          <p className="text-muted-foreground mt-2">Siga os passos — as regras do livro do jogador são aplicadas automaticamente.</p>
          <div className="mt-4 flex justify-center gap-1">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <div key={i} className={`h-1.5 w-10 rounded-full ${i <= step ? "bg-primary" : "bg-muted"}`} />
            ))}
          </div>
        </header>

        <Card>
          <CardHeader>
            <CardTitle>
              {["Identidade", "Raça", "Classe", "Antecedente", "Atributos", "Perícias", isCaster ? "Magias" : "Detalhes", "Detalhes & Download"][step]}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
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
                    <p className="text-xs text-muted-foreground mb-2">Nomes em inglês vindos da API dnd5eapi.</p>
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
                  <div><Label>Traços de personalidade</Label><Textarea rows={2} value={tracos} onChange={e => setTracos(e.target.value)} /></div>
                  <div><Label>Ideais</Label><Textarea rows={2} value={ideais} onChange={e => setIdeais(e.target.value)} /></div>
                  <div><Label>Vínculos</Label><Textarea rows={2} value={vinculos} onChange={e => setVinculos(e.target.value)} /></div>
                  <div><Label>Fraquezas</Label><Textarea rows={2} value={fraquezas} onChange={e => setFraquezas(e.target.value)} /></div>
                </div>
              </div>
            )}

            <div className="flex justify-between pt-4 border-t">
              <Button variant="outline" disabled={step === 0} onClick={() => setStep(s => s - 1)}>Voltar</Button>
              {step < totalSteps - 1 ? (
                <Button disabled={!canNext()} onClick={() => setStep(s => s + 1)}>Próximo</Button>
              ) : (
                <Button onClick={handleDownload}>Baixar ficha (JSON)</Button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
