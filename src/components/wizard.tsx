import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Dices, Download, Minus, Plus, RotateCcw, WandSparkles } from "lucide-react";
import { AdSlot } from "@/components/ad-slot";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  ABILITIES, ABILITY_LABEL, ALIGNMENTS, BACKGROUNDS, CLASSES, POINT_BUY_COST, RACES, SKILLS, STANDARD_ARRAY,
  asiPoints, formatBonus, skillLabel, spellLimit,
} from "@/lib/dnd/data";
import { buildCharacterSheet } from "@/lib/dnd/builder";
import { ATRIBUTOS_INICIAIS, EMPTY_DRAFT, deriveDraft, type Draft, type Method } from "@/lib/dnd/draft";
import { sugerirMagias } from "@/lib/dnd/presets";
import { personagemAleatorio } from "@/lib/dnd/random";
import { spellsForClass } from "@/lib/dnd/spells";
import type { Ability } from "@/lib/dnd/types";
import { SPELL_LEVEL_MAP } from "@/lib/fillSheet/fieldMap";
import { CTA_CLASS } from "@/lib/site";

const STORAGE_KEY = "mythrune:ficha";
const sinal = (n: number) => (n >= 0 ? `+${n}` : String(n));
const modificador = (v: number) => Math.floor((v - 10) / 2);
const semAcento = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const contar = (n: number, singular: string) => `${n} ${singular}${n === 1 ? "" : "s"}`;

function rolar4d6() {
  const rolls = Array.from({ length: 4 }, () => 1 + Math.floor(Math.random() * 6)).sort((a, b) => a - b);
  return rolls[1] + rolls[2] + rolls[3];
}

export function Wizard() {
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [carregado, setCarregado] = useState(false);
  const [baixando, setBaixando] = useState(false);
  const [erro, setErro] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [busca, setBusca] = useState("");
  const [circulosAbertos, setCirculosAbertos] = useState<string[]>([]);
  const [confirmarAleatorio, setConfirmarAleatorio] = useState(false);
  const focarAoFechar = useRef(false);
  const tituloRef = useRef<HTMLHeadingElement>(null);

  const set = (patch: Partial<Draft>) => {
    setDraft((d) => ({ ...d, ...patch }));
    setPdfUrl(""); // o PDF já gerado não reflete a mudança
  };

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(STORAGE_KEY);
      if (salvo) setDraft({ ...EMPTY_DRAFT, ...JSON.parse(salvo) });
    } catch {
      // rascunho ilegível: começa do zero
    }
    setCarregado(true);
  }, []);

  useEffect(() => {
    if (!carregado) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // navegação privada ou sem espaço: segue sem salvar
    }
  }, [draft, carregado]);

  useEffect(() => {
    if (pdfUrl) return () => URL.revokeObjectURL(pdfUrl);
  }, [pdfUrl]);

  const p = useMemo(() => deriveDraft(draft), [draft]);
  const { race, cls, bg, magia, finais, steps, step } = p;
  const passo = steps[step];
  const ultimo = step === steps.length - 1;
  const sheet = useMemo(() => (p.completo ? buildCharacterSheet(p.input) : null), [p]);
  const listaMagias = useMemo(() => (cls ? spellsForClass(cls.nome) : []), [cls]);

  function focarTitulo() {
    tituloRef.current?.focus({ preventScroll: true });
    tituloRef.current?.scrollIntoView({ block: "start" });
  }

  function irPara(i: number) {
    set({ step: i });
    requestAnimationFrame(focarTitulo); // espera o passo novo renderizar
  }

  const filtrarMagias = (texto: string) => {
    const q = semAcento(texto.trim());
    return listaMagias.filter((m) => m.nivel <= (magia?.maxNivel ?? 0) && semAcento(`${m.nome} ${m.original}`).includes(q));
  };

  // a busca abre os círculos com resultado; limpar a busca fecha tudo de novo
  function buscarMagia(texto: string) {
    setBusca(texto);
    setCirculosAbertos(texto.trim() ? [...new Set(filtrarMagias(texto).map((m) => String(m.nivel)))] : []);
  }

  function trocarFicha(nova: Draft) {
    setDraft(nova);
    setPdfUrl("");
    setErro("");
    buscarMagia("");
  }

  const fichaVazia = JSON.stringify({ ...draft, step: 0, nivel: 1, nomeJogador: "" }) === JSON.stringify(EMPTY_DRAFT);

  function criarAleatorio() {
    trocarFicha(personagemAleatorio(draft.nivel, draft.nomeJogador));
  }

  function pedirAleatorio() {
    if (!fichaVazia) return setConfirmarAleatorio(true);
    criarAleatorio();
    requestAnimationFrame(focarTitulo);
  }

  async function handleDownload() {
    if (!sheet) return;
    setBaixando(true);
    setErro("");
    try {
      const [{ fillSheet }, response] = await Promise.all([
        import("@/lib/fillSheet/fillSheet"),
        fetch("/ficha-dnd.pdf"),
      ]);
      if (!response.ok) throw new Error(`ficha-dnd.pdf: HTTP ${response.status}`);
      const bytes = await fillSheet(await response.arrayBuffer(), sheet);
      const url = URL.createObjectURL(new Blob([bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" }));
      setPdfUrl(url);
      const a = document.createElement("a");
      a.href = url;
      a.download = nomeArquivo;
      document.body.append(a);
      a.click();
      a.remove();
    } catch (e) {
      console.error(e);
      setErro("Não foi possível gerar o PDF. Verifique a conexão e tente de novo; sua ficha continua salva aqui.");
    } finally {
      setBaixando(false);
    }
  }

  const magiasFiltradas = filtrarMagias(busca);
  const totalMagias = p.input.truques.length + p.input.magiasConhecidas.length;
  const avisoMagias = !magia || p.input.magiasConhecidas.length || (!magia.maxNivel && p.input.truques.length)
    ? ""
    : p.input.truques.length
      ? "Nenhuma magia escolhida: só os truques vão para o PDF, e as linhas de magia sairão em branco para você preencher."
      : "Nenhuma magia escolhida: a lista de truques e magias sairá em branco no PDF, para você preencher do seu jeito.";

  const nomeArquivo = `${draft.nomePersonagem.trim().replace(/[\\/:*?"<>|\s]+/g, "_") || "ficha"}.pdf`;
  const totalAsi = asiPoints(draft.classeNome, draft.nivel);

  const toggle = (lista: string[], item: string, on: boolean) => (on ? [...lista, item] : lista.filter((x) => x !== item));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <section aria-label="Criador de ficha" className="lg:col-span-8 min-w-0">
        <div className="bg-card border border-border rounded-xl shadow-lg">
          <div className="sm:hidden px-4 pt-4">
            <p className="text-xs font-semibold text-muted-foreground">Passo {step + 1} de {steps.length}</p>
            <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-amber-600" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
            </div>
          </div>
          <ol className="hidden sm:flex border-b border-border bg-muted/30 rounded-t-xl overflow-x-auto">
            {steps.map((s, i) => (
              <li key={s.id} className="flex-1 min-w-20">
                <button
                  type="button"
                  onClick={() => irPara(i)}
                  disabled={i > p.alcancavel}
                  aria-current={i === step ? "step" : undefined}
                  className={`w-full py-3 text-center border-b-2 cursor-pointer disabled:cursor-default disabled:opacity-50 ${
                    i === step ? "border-amber-500" : "border-transparent hover:bg-accent disabled:hover:bg-transparent"
                  }`}
                >
                  <span className={`block text-[10px] font-bold uppercase tracking-wider ${i === step ? "text-amber-700 dark:text-amber-500" : "text-muted-foreground"}`}>
                    Passo {i + 1}
                  </span>
                  <span className="text-xs font-semibold">{s.label}</span>
                </button>
              </li>
            ))}
          </ol>

          <div className="p-4 sm:p-6 md:p-8 space-y-4">

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <h2 ref={tituloRef} tabIndex={-1} className="font-display text-2xl font-bold outline-none scroll-mt-20">
                {passo.label}
              </h2>

              {passo.id === "identidade" && (
                <Button type="button" variant="outline" size="sm" disabled={!carregado} onClick={pedirAleatorio}>
                  <Dices /> Personagem aleatório
                </Button>
              )}

              {passo.id === "magias" && cls && magia && (
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => set(sugerirMagias(cls, p.input.subclasseNome, draft.nivel, modificador(finais[magia.ability]), { truques: p.input.truques, magias: p.input.magiasConhecidas }))}
                  >
                    <WandSparkles /> {totalMagias ? "Completar com a seleção pronta" : "Usar seleção pronta"}
                  </Button>
                  <Button type="button" variant="ghost" size="sm" disabled={!totalMagias} onClick={() => set({ truques: [], magiasConhecidas: [] })}>
                    Limpar tudo
                  </Button>
                </div>
              )}
            </div>

            {passo.id === "identidade" && (
              <div className="grid gap-4">
                <p className="text-sm text-muted-foreground">
                  Quer uma ficha pronta para jogar? Escolha o nível e toque em “Personagem aleatório”. Dá para mudar tudo antes de baixar.
                </p>
                <Campo label="Nome do personagem *">
                  {(id) => <Input id={id} maxLength={60} autoComplete="off" value={draft.nomePersonagem} onChange={(e) => set({ nomePersonagem: e.target.value })} />}
                </Campo>
                <Campo label="Nome do jogador">
                  {(id) => <Input id={id} maxLength={60} value={draft.nomeJogador} onChange={(e) => set({ nomeJogador: e.target.value })} />}
                </Campo>
                <div className="grid grid-cols-2 gap-4">
                  <Campo label="Nível">
                    {(id) => (
                      <Select value={String(draft.nivel)} onValueChange={(v) => set({ nivel: Number(v) })}>
                        <SelectTrigger id={id}><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 20 }, (_, i) => <SelectItem key={i} value={String(i + 1)}>{i + 1}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    )}
                  </Campo>
                  <Campo label="Alinhamento">
                    {(id) => (
                      <Select value={draft.alinhamento} onValueChange={(v) => set({ alinhamento: v })}>
                        <SelectTrigger id={id}><SelectValue /></SelectTrigger>
                        <SelectContent>{ALIGNMENTS.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent>
                      </Select>
                    )}
                  </Campo>
                </div>
              </div>
            )}

            {passo.id === "raca" && (
              <>
                <Opcoes
                  titulo="Escolha sua raça"
                  valor={draft.racaNome}
                  onChange={(v) => v !== draft.racaNome && set({ racaNome: v, subracaNome: undefined, bonusRaca: [], periciasRaca: [] })}
                  opcoes={RACES.map((r) => ({ nome: r.nome, descricao: r.resumo }))}
                />
                {race?.subracas && (
                  <Opcoes
                    titulo="Sub-raça"
                    valor={draft.subracaNome ?? ""}
                    onChange={(v) => set({ subracaNome: v })}
                    opcoes={race.subracas.map((s) => ({ nome: s.nome, descricao: `${formatBonus(s.bonus)}. ${s.tracos.join("; ")}` }))}
                  />
                )}
                {race && (
                  <Detalhes itens={[
                    ["Bônus", formatBonus(race.bonus)],
                    ["Deslocamento", `${String(p.sub?.deslocamento ?? race.deslocamento).replace(".", ",")} m`],
                    ["Idiomas", race.idiomas.join(", ")],
                    ["Traços", race.tracos.join("; ")],
                  ]} />
                )}
              </>
            )}

            {passo.id === "classe" && (
              <>
                <Opcoes
                  titulo="Escolha sua classe"
                  valor={draft.classeNome}
                  onChange={(v) => v !== draft.classeNome && set({ classeNome: v, subclasseNome: undefined, periciasEscolhidas: [], truques: [], magiasConhecidas: [] })}
                  opcoes={CLASSES.map((c) => ({ nome: c.nome, descricao: c.resumo }))}
                />
                {cls && draft.nivel >= cls.subclasse.nivel && (
                  <Opcoes
                    titulo="Subclasse"
                    valor={draft.subclasseNome ?? ""}
                    onChange={(v) => set({ subclasseNome: v })}
                    opcoes={cls.subclasse.opcoes.map((nome) => ({ nome }))}
                  />
                )}
                {cls && (
                  <Detalhes itens={[
                    ["Dado de vida", `d${cls.dadoVida}`],
                    ["Atributo principal", cls.atributoPrincipal.map((a) => ABILITY_LABEL[a]).join(" ou ")],
                    ["Salvaguardas", cls.salvas.map((a) => ABILITY_LABEL[a]).join(", ")],
                    ["Armaduras", cls.armaduras.join(", ") || "nenhuma"],
                    ["Armas", cls.armas.join(", ")],
                    ...(draft.nivel < cls.subclasse.nivel ? [["Subclasse", `a partir do nível ${cls.subclasse.nivel}`] as [string, string]] : []),
                  ]} />
                )}
              </>
            )}

            {passo.id === "antecedente" && (
              <>
                <Opcoes
                  titulo="O que você fazia antes de se aventurar?"
                  valor={draft.antecedenteNome}
                  onChange={(v) => set({ antecedenteNome: v })}
                  opcoes={BACKGROUNDS.map((b) => ({ nome: b.nome, descricao: b.pericias.map(skillLabel).join(" e ") }))}
                />
                {bg && (
                  <Detalhes itens={[
                    ["Perícias", bg.pericias.map(skillLabel).join(", ")],
                    ["Idiomas/ferramentas", bg.idiomasOuFerramentas],
                    ["Equipamento", bg.equipamento],
                    ["Característica", bg.caracteristica],
                  ]} />
                )}
              </>
            )}

            {passo.id === "atributos" && (
              <>
                <Campo label="Método de geração">
                  {(id) => (
                    <Select value={draft.method} onValueChange={(v) => set({ method: v as Method, atributos: ATRIBUTOS_INICIAIS })}>
                      <SelectTrigger id={id}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="array">Valores padrão (15, 14, 13, 12, 10, 8)</SelectItem>
                        <SelectItem value="pointbuy">Compra de pontos (27 pontos)</SelectItem>
                        <SelectItem value="roll">Rolar 4d6 (descarta o menor)</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </Campo>

                {cls && <p className="text-sm text-muted-foreground">Dica: {cls.nome} usa principalmente {cls.atributoPrincipal.map((a) => ABILITY_LABEL[a]).join(" e ")}.</p>}
                {draft.method === "pointbuy" && <p className="text-sm">Pontos restantes: <Badge variant="secondary">{p.pontosCompra}</Badge></p>}
                {draft.method === "roll" && (
                  <Button type="button" variant="secondary" onClick={() => set({ atributos: Object.fromEntries(ABILITIES.map((a) => [a, rolar4d6()])) as Record<Ability, number> })}>
                    <Dices /> Rolar 4d6 para todos
                  </Button>
                )}
                {draft.method === "array" && <p className="text-sm text-muted-foreground">Escolher um valor já usado troca os dois de lugar.</p>}

                <div className="space-y-2">
                  {ABILITIES.map((a) => (
                    <div key={a} className="flex items-center gap-3">
                      <Label htmlFor={`attr-${a}`} className="w-24 sm:w-32">{ABILITY_LABEL[a]}</Label>
                      {draft.method === "array" && (
                        <Select
                          value={String(draft.arrayAssign[a] ?? "")}
                          onValueChange={(v) => {
                            const novo = { ...draft.arrayAssign };
                            const dono = ABILITIES.find((x) => novo[x] === Number(v));
                            if (dono && novo[a]) novo[dono] = novo[a];
                            else if (dono) delete novo[dono];
                            novo[a] = Number(v);
                            set({ arrayAssign: novo });
                          }}
                        >
                          <SelectTrigger id={`attr-${a}`} className="w-24"><SelectValue placeholder="—" /></SelectTrigger>
                          <SelectContent>{STANDARD_ARRAY.map((v) => <SelectItem key={v} value={String(v)}>{v}</SelectItem>)}</SelectContent>
                        </Select>
                      )}
                      {draft.method === "pointbuy" && (
                        <Contador
                          rotulo={ABILITY_LABEL[a]}
                          valor={draft.atributos[a]}
                          onChange={(v) => set({ atributos: { ...draft.atributos, [a]: v } })}
                          podeSubir={draft.atributos[a] < 15 && POINT_BUY_COST[draft.atributos[a] + 1] - POINT_BUY_COST[draft.atributos[a]] <= p.pontosCompra}
                          podeDescer={draft.atributos[a] > 8}
                        />
                      )}
                      {draft.method === "roll" && (
                        <Input
                          id={`attr-${a}`} type="number" inputMode="numeric" min={3} max={18} className="w-24"
                          value={draft.atributos[a] || ""}
                          onChange={(e) => set({ atributos: { ...draft.atributos, [a]: Number(e.target.value) || 0 } })}
                        />
                      )}
                      <span className="text-sm text-muted-foreground tabular-nums">
                        final <strong className="text-foreground">{finais[a]}</strong> ({sinal(modificador(finais[a]))})
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">O valor final já soma o bônus de raça.</p>

                {p.meioElfo && (
                  <Marcacoes
                    titulo="Meio-elfo: +1 em dois atributos"
                    selecionadas={draft.bonusRaca}
                    max={2}
                    opcoes={ABILITIES.filter((a) => a !== "carisma").map((a) => ({ valor: a, rotulo: ABILITY_LABEL[a] }))}
                    onToggle={(a, on) => set({ bonusRaca: toggle(draft.bonusRaca, a, on) as Ability[] })}
                  />
                )}

                {(totalAsi > 0 || p.pontosAsi < 0) && (
                  <fieldset className="space-y-2">
                    <legend className="text-sm font-semibold mb-1">Aumentos por nível: {p.pontosAsi} de {totalAsi} pontos restantes</legend>
                    <p className="text-xs text-muted-foreground">Vai pegar um talento? Deixe 2 pontos sem usar e anote o talento na ficha.</p>
                    {ABILITIES.map((a) => (
                      <div key={a} className="flex items-center gap-3">
                        <span className="text-sm w-24 sm:w-32">{ABILITY_LABEL[a]}</span>
                        <Contador
                          rotulo={`aumento de ${ABILITY_LABEL[a]}`}
                          valor={draft.asi[a] ?? 0}
                          onChange={(v) => set({ asi: { ...draft.asi, [a]: v } })}
                          podeSubir={p.pontosAsi > 0 && finais[a] < 20}
                          podeDescer={(draft.asi[a] ?? 0) > 0}
                        />
                      </div>
                    ))}
                  </fieldset>
                )}
              </>
            )}

            {passo.id === "pericias" && cls && (
              <>
                <p className="text-sm text-muted-foreground">
                  Você já tem {p.periciasFixas.map(skillLabel).join(", ")} pelo antecedente e pela raça.
                </p>
                <Marcacoes
                  titulo={`Perícias de ${cls.nome}`}
                  selecionadas={p.periciasClasse}
                  max={cls.pericias.escolher}
                  opcoes={cls.pericias.opcoes.map((k) => ({ valor: k, rotulo: skillLabel(k), bloqueada: p.periciasFixas.includes(k) || p.periciasRaca.includes(k) }))}
                  onToggle={(k, on) => set({ periciasEscolhidas: toggle(p.periciasClasse, k, on) })}
                />
                {p.meioElfo && (
                  <Marcacoes
                    titulo="Meio-elfo: duas perícias à escolha"
                    selecionadas={p.periciasRaca}
                    max={2}
                    opcoes={SKILLS.map((s) => ({ valor: s.key, rotulo: s.label, bloqueada: p.periciasFixas.includes(s.key) || p.periciasClasse.includes(s.key) }))}
                    onToggle={(k, on) => set({ periciasRaca: toggle(p.periciasRaca, k, on) })}
                  />
                )}
              </>
            )}

            {passo.id === "magias" && cls && magia && (
              <>
                <p className="text-sm text-muted-foreground">
                  Sugestão para o nível {draft.nivel}: {[
                    magia.maxNivel > 0 && contar(spellLimit(cls.nome, draft.nivel, modificador(finais[magia.ability])), "magia"),
                    magia.truques > 0 && contar(magia.truques, "truque"),
                  ].filter(Boolean).join(" e ")}. Você pode deixar em branco e preencher depois.
                </p>
                <p aria-live="polite" className="text-sm font-medium">
                  {avisoMagias || `Total marcado: ${contar(p.input.magiasConhecidas.length, "magia")} e ${contar(p.input.truques.length, "truque")}.`}
                </p>
                <Campo label="Buscar magia (português ou inglês)">
                  {(id) => <Input id={id} type="search" value={busca} onChange={(e) => buscarMagia(e.target.value)} />}
                </Campo>
                <Accordion type="multiple" value={circulosAbertos} onValueChange={setCirculosAbertos}>
                  {Array.from({ length: magia.maxNivel + 1 }, (_, nivel) => {
                    const opcoes = magiasFiltradas.filter((m) => m.nivel === nivel);
                    if (!opcoes.length || (nivel === 0 && !magia.truques)) return null;
                    const escolhidas = nivel === 0
                      ? p.input.truques
                      : p.input.magiasConhecidas.filter((m) => m.nivel === nivel).map((m) => m.nome);
                    const max = nivel === 0 ? magia.truques : SPELL_LEVEL_MAP[nivel].linhas.length;
                    const titulo = nivel === 0 ? "Truques" : `${nivel}º círculo`;
                    return (
                      <AccordionItem key={nivel} value={String(nivel)}>
                        <AccordionTrigger>
                          <span className="flex-1">{titulo}</span>
                          <span className="mr-3 font-normal text-muted-foreground">{contar(escolhidas.length, nivel === 0 ? "marcado" : "marcada")}</span>
                        </AccordionTrigger>
                        <AccordionContent className="pt-1">
                          <Marcacoes
                            titulo={titulo}
                            tituloOculto
                            selecionadas={escolhidas}
                            max={max}
                            avisoLimite={nivel === 0
                              ? `Você já marcou ${contar(max, "truque")}, o máximo para o nível ${draft.nivel}. Desmarque um para trocar.`
                              : `As ${max} linhas deste círculo no PDF já estão ocupadas. Desmarque uma magia para trocar.`}
                            opcoes={opcoes.map((m) => ({ valor: m.nome, rotulo: m.nome, detalhe: m.original }))}
                            onToggle={(nome, on) => set(nivel === 0
                              ? { truques: toggle(p.input.truques, nome, on) }
                              : { magiasConhecidas: on ? [...p.input.magiasConhecidas, { nome, nivel }] : p.input.magiasConhecidas.filter((m) => m.nome !== nome) })}
                          />
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
                {!magiasFiltradas.length && <p className="text-sm">Nenhuma magia encontrada para “{busca.trim()}”.</p>}
                <p className="text-xs text-muted-foreground">A lista traz as magias do SRD, o conjunto aberto das regras. Outras podem ser digitadas no PDF.</p>
              </>
            )}

            {passo.id === "final" && (
              <>
                <p className="text-sm text-muted-foreground">Tudo aqui é opcional. Quando terminar, baixe a ficha em PDF: ela continua editável.</p>
                {avisoMagias && <p className="text-sm font-medium rounded-lg border border-amber-600 bg-amber-600/10 p-3">{avisoMagias}</p>}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {([["idade", "Idade"], ["altura", "Altura"], ["peso", "Peso"], ["corOlhos", "Olhos"], ["corPele", "Pele"], ["corCabelo", "Cabelo"]] as const).map(([k, label]) => (
                    <Campo key={k} label={label}>
                      {(id) => <Input id={id} maxLength={30} value={draft[k] ?? ""} onChange={(e) => set({ [k]: e.target.value })} />}
                    </Campo>
                  ))}
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {([["tracosPersonalidade", "Personalidade", 300], ["ideais", "Ideais", 250], ["vinculos", "Vínculos", 250], ["fraquezas", "Fraquezas", 250], ["aparencia", "Aparência", 1200], ["historia", "História", 2500]] as const).map(([k, label, max]) => (
                    <Campo key={k} label={label}>
                      {(id) => <Textarea id={id} rows={3} maxLength={max} value={draft[k] ?? ""} onChange={(e) => set({ [k]: e.target.value })} />}
                    </Campo>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="sticky bottom-0 bg-card border-t border-border rounded-b-xl px-4 sm:px-6 md:px-8 py-4">
            <p aria-live="polite" className={`text-sm mb-3 empty:hidden ${erro ? "text-destructive" : "text-muted-foreground"}`}>
              {erro || passo.falta}
            </p>
            {ultimo && pdfUrl && !erro && (
              <p className="text-sm mb-3">
                Ficha pronta. Se o download não começou, <a className="underline font-medium" href={pdfUrl} download={nomeArquivo}>baixe por aqui</a>.
              </p>
            )}
            <div className="flex justify-between gap-3">
              <Button variant="outline" disabled={step === 0} onClick={() => irPara(step - 1)}>Voltar</Button>
              {ultimo ? (
                <Button disabled={!sheet || baixando} onClick={handleDownload} className={CTA_CLASS}>
                  <Download /> {baixando ? "Gerando…" : "Baixar ficha"}
                </Button>
              ) : (
                <Button disabled={!carregado || !!passo.falta} onClick={() => irPara(step + 1)} className={CTA_CLASS}>Próximo passo</Button>
              )}
            </div>
          </div>
        </div>
        <AdSlot slot="conteudo" className="mt-8" />
      </section>

      <aside className="lg:col-span-4 space-y-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="font-display text-lg font-bold mb-4">Seu personagem</h2>
          <dl className="space-y-3 text-sm">
            {[
              ["Nome", draft.nomePersonagem],
              ["Raça", p.sub?.nome ?? race?.nome],
              ["Classe", cls && `${cls.nome} ${draft.nivel}`],
              ["Subclasse", p.input.subclasseNome],
              ["Antecedente", bg?.nome],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{k}</dt>
                <dd className="font-medium text-right truncate">{v || "—"}</dd>
              </div>
            ))}
          </dl>
          {sheet && (
            <dl className="mt-5 pt-5 border-t border-border grid grid-cols-4 gap-2 text-center">
              {[["PV", sheet.pontosVidaMaximos], ["CA", sheet.classeArmadura], ["Inic.", sheet.iniciativa], ["Desl.", sheet.deslocamento]].map(([k, v]) => (
                <div key={k} className="flex flex-col-reverse">
                  <dt className="text-xs text-muted-foreground">{k}</dt>
                  <dd className="text-lg font-bold tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          )}
          <p className="mt-5 text-xs text-muted-foreground">A ficha fica salva automaticamente neste navegador.</p>
          <Button variant="outline" size="sm" className="mt-3 w-full" disabled={!carregado} onClick={pedirAleatorio}>
            <Dices /> Personagem aleatório
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" className="mt-2 w-full"><RotateCcw /> Novo personagem</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Começar um novo personagem?</AlertDialogTitle>
                <AlertDialogDescription>O personagem atual será apagado deste navegador. Baixe o PDF antes se quiser guardá-lo.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                <AlertDialogAction onClick={() => trocarFicha({ ...EMPTY_DRAFT, nomeJogador: draft.nomeJogador })}>
                  Apagar e começar
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        <AdSlot slot="lateral" />
      </aside>

      <AlertDialog open={confirmarAleatorio} onOpenChange={setConfirmarAleatorio}>
        <AlertDialogContent
          onCloseAutoFocus={(e) => {
            if (!focarAoFechar.current) return;
            focarAoFechar.current = false;
            e.preventDefault();
            focarTitulo();
          }}
        >
          <AlertDialogHeader>
            <AlertDialogTitle>Substituir a ficha atual?</AlertDialogTitle>
            <AlertDialogDescription>
              Um personagem aleatório de nível {draft.nivel} vai ocupar o lugar da ficha atual, que será apagada deste navegador. Baixe o PDF antes se quiser guardá-la.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => { focarAoFechar.current = true; criarAleatorio(); }}>Substituir ficha</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function Campo({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children(id)}
    </div>
  );
}

function Opcoes({ titulo, valor, onChange, opcoes }: {
  titulo: string;
  valor: string;
  onChange: (v: string) => void;
  opcoes: { nome: string; descricao?: string }[];
}) {
  const name = useId();
  return (
    <fieldset>
      <legend className="text-sm font-semibold mb-2">{titulo}</legend>
      <div className="grid sm:grid-cols-2 gap-2">
        {opcoes.map((o) => (
          <label
            key={o.nome}
            className="relative block rounded-lg border border-border p-3 cursor-pointer hover:bg-accent has-checked:border-amber-600 has-checked:bg-amber-600/10 has-focus-visible:ring-2 has-focus-visible:ring-ring"
          >
            <input type="radio" name={name} className="sr-only" checked={valor === o.nome} onChange={() => onChange(o.nome)} />
            <span className="block font-semibold text-sm">{o.nome}</span>
            {o.descricao && <span className="block text-xs text-muted-foreground mt-0.5">{o.descricao}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Marcacoes({ titulo, tituloOculto, avisoLimite, selecionadas, max, opcoes, onToggle }: {
  titulo: string;
  tituloOculto?: boolean;
  avisoLimite?: string;
  selecionadas: string[];
  max: number;
  opcoes: { valor: string; rotulo: string; detalhe?: string; bloqueada?: boolean }[];
  onToggle: (valor: string, on: boolean) => void;
}) {
  const cheio = selecionadas.length >= max;
  return (
    <fieldset>
      <legend className={tituloOculto ? "sr-only" : "text-sm font-semibold mb-2"}>
        {titulo}{!tituloOculto && ` (${selecionadas.length}/${max})`}
      </legend>
      {cheio && avisoLimite && <p role="status" className="text-sm mb-3">{avisoLimite}</p>}
      <div className="grid sm:grid-cols-2 gap-2">
        {opcoes.map((o) => {
          const checked = selecionadas.includes(o.valor);
          const disabled = o.bloqueada || (cheio && !checked);
          return (
            <label key={o.valor} className={`flex items-center gap-3 rounded-md border border-border p-2.5 text-sm ${disabled ? "opacity-50" : "cursor-pointer hover:bg-accent"}`}>
              <Checkbox checked={checked} disabled={disabled} onCheckedChange={(c) => onToggle(o.valor, c === true)} />
              <span className="min-w-0">
                {o.rotulo}
                {o.detalhe && <span className="block text-xs text-muted-foreground" lang="en">{o.detalhe}</span>}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function Contador({ rotulo, valor, onChange, podeSubir, podeDescer }: {
  rotulo: string;
  valor: number;
  onChange: (v: number) => void;
  podeSubir: boolean;
  podeDescer: boolean;
}) {
  return (
    <div className="flex items-center gap-1">
      <Button type="button" variant="outline" size="icon" disabled={!podeDescer} onClick={() => onChange(valor - 1)} aria-label={`Diminuir ${rotulo}`}><Minus /></Button>
      <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">{valor}</span>
      <Button type="button" variant="outline" size="icon" disabled={!podeSubir} onClick={() => onChange(valor + 1)} aria-label={`Aumentar ${rotulo}`}><Plus /></Button>
    </div>
  );
}

function Detalhes({ itens }: { itens: [string, string][] }) {
  return (
    <dl className="text-sm space-y-1 p-4 rounded-md bg-muted">
      {itens.map(([k, v]) => (
        <div key={k}><dt className="inline font-semibold">{k}: </dt><dd className="inline">{v}</dd></div>
      ))}
    </dl>
  );
}
