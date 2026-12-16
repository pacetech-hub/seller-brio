import { useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { products, formatCurrency } from "../data/mockData";
import { attrOptions, getAttr, type AttrKey } from "../data/filterAttributes";
import {
  defaultFilters, priceTables, lines, categories, allColors, colorSwatch, priceMin, priceMax,
  type CatalogFilters,
} from "./LojistaFiltersSidebar";

interface Props {
  filters: CatalogFilters;
  onChange: (f: CatalogFilters) => void;
  scopeLines?: string[];
}

type TabId = "categoria" | "lancamentos" | "estilos" | "linhas" | "cores" | "diferenciais" | "mais";

const maisItems: { key: AttrKey; label: string }[] = [
  { key: "destaques", label: "Destaques" },
  { key: "modelos", label: "Modelos" },
  { key: "cabedais", label: "Cabedais" },
  { key: "sugestao", label: "Sugestão PDV" },
  { key: "grade", label: "Grades" },
  { key: "tipo", label: "Tipo" },
  { key: "segmento", label: "Segmento" },
  { key: "faturamento", label: "Previsão de Faturamento" },
  { key: "caracteristicas", label: "Características" },
  { key: "detalhes", label: "Detalhes" },
  { key: "altura", label: "Altura" },
  { key: "bico", label: "Bico" },
  { key: "construcao", label: "Construção" },
];

const norm = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const SEARCH_MIN = 6; // a partir de quantas opções o campo de busca aparece

function FilterSearch({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="px-5 pt-4 pb-2">
      <div className="relative">
        <span className="absolute -top-2 left-3 px-1 bg-card text-muted-foreground" style={{ fontSize: "0.68rem" }}>Filtrar {label}</span>
        <input
          type="text"
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={`Digite para filtrar`}
          className="w-full px-3 py-2.5 pr-9 rounded-lg border border-border bg-card text-foreground outline-none focus:border-primary"
          style={{ fontSize: "0.85rem" }}
        />
        <Search className="w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2" />
      </div>
    </div>
  );
}

export function CatalogFilterBar({ filters, onChange, scopeLines }: Props) {
  const [open, setOpen] = useState<{ tab: TabId; x: number } | null>(null);
  const [sub, setSub] = useState<AttrKey | null>(null);
  const [query, setQuery] = useState("");
  const barRef = useRef<HTMLDivElement>(null);

  const scoped = scopeLines ? products.filter(p => scopeLines.includes(p.line)) : products;
  const visibleLines = (scopeLines ? lines.filter(l => l === "Todos" || scopeLines.includes(l)) : lines);
  const showLines = visibleLines.length > 2;

  const attrCount = (k: AttrKey) => (filters.attrs[k] ?? []).length;
  const tabs: { id: TabId; label: string; badge: number; hidden?: boolean }[] = [
    { id: "categoria", label: "Categoria", badge: attrCount("categoria") },
    { id: "lancamentos", label: "Lançamentos", badge: attrCount("lancamento") },
    { id: "estilos", label: "Estilos", badge: filters.category !== "Todos" ? 1 : 0 },
    { id: "linhas", label: "Linhas", badge: filters.line !== "Todos" ? 1 : 0, hidden: !showLines },
    { id: "cores", label: "Cores", badge: filters.colors.length },
    { id: "diferenciais", label: "Diferenciais", badge: attrCount("diferenciais") },
    {
      id: "mais", label: "Mais",
      badge: maisItems.reduce((n, i) => n + attrCount(i.key), 0) + (filters.priceRange[1] !== priceMax ? 1 : 0),
    },
  ];

  const toggleTab = (id: TabId, el: HTMLElement) => {
    setQuery("");
    if (open?.tab === id) { setOpen(null); setSub(null); return; }
    const bar = barRef.current!.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    setSub(null);
    setOpen({ tab: id, x: r.left + r.width / 2 - bar.left });
  };
  const close = () => { setOpen(null); setSub(null); setQuery(""); };

  const toggleAttr = (key: AttrKey, value: string) => {
    const cur = filters.attrs[key] ?? [];
    const next = cur.includes(value) ? cur.filter(v => v !== value) : [...cur, value];
    onChange({ ...filters, attrs: { ...filters.attrs, [key]: next } });
  };
  const clearAttr = (key: AttrKey) => onChange({ ...filters, attrs: { ...filters.attrs, [key]: [] } });
  const clearAll = () => onChange({ ...defaultFilters, priceTable: filters.priceTable, search: filters.search });

  const AttrList = ({ k }: { k: AttrKey }) => {
    const counts = new Map<string, number>();
    scoped.forEach(p => getAttr(p, k).forEach(v => counts.set(v, (counts.get(v) ?? 0) + 1)));
    const sel = filters.attrs[k] ?? [];
    return (
      <div className="py-1">
        {attrOptions[k].filter(o => counts.has(o) && norm(o).includes(norm(query))).map(o => (
          <label key={o} className="flex items-center gap-3 px-5 py-2.5 cursor-pointer hover:bg-secondary/50 text-foreground" style={{ fontSize: "0.85rem" }}>
            <input type="checkbox" checked={sel.includes(o)} onChange={() => toggleAttr(k, o)} className="accent-primary w-4 h-4" />
            <span className="flex-1">{o}</span>
            <span className="text-muted-foreground" style={{ fontSize: "0.72rem" }}>{counts.get(o)}</span>
          </label>
        ))}
      </div>
    );
  };

  const ChipList = ({ options, value, onPick }: { options: string[]; value: string; onPick: (v: string) => void }) => (
    <div className="py-1">
      {options.filter(o => norm(o).includes(norm(query))).map(o => (
        <button key={o} onClick={() => onPick(o)} className={`w-full flex items-center justify-between px-5 py-2.5 text-left hover:bg-secondary/50 ${value === o ? "text-primary" : "text-foreground"}`} style={{ fontSize: "0.85rem", fontWeight: value === o ? 600 : 400 }}>
          {o}
          {value === o && <span className="w-2 h-2 rounded-full bg-primary" />}
        </button>
      ))}
    </div>
  );

  const Header = ({ title, onClear, back }: { title: string; onClear?: () => void; back?: () => void }) => (
    <div className="flex items-center justify-between px-5 py-3 border-b border-border sticky top-0 bg-card z-10">
      {back
        ? <button onClick={back} className="text-primary flex items-center" aria-label="Voltar"><ChevronLeft className="w-5 h-5" /></button>
        : <button onClick={close} className="text-primary" aria-label="Fechar"><X className="w-4 h-4" /></button>}
      <p className="text-foreground" style={{ fontSize: "0.9rem", fontWeight: 600 }}>{title}</p>
      {onClear
        ? <button onClick={onClear} className="text-primary uppercase" style={{ fontSize: "0.68rem", fontWeight: 600, letterSpacing: "0.03em" }}>Limpar filtros</button>
        : <span className="w-12" />}
    </div>
  );

  const attrAvail = (k: AttrKey) => attrOptions[k].filter(o => scoped.some(p => getAttr(p, k).includes(o))).length;
  const searchFor = (label: string, n: number) =>
    n >= SEARCH_MIN ? <FilterSearch key="fs" label={label} value={query} onChange={setQuery} /> : null;

  const renderPanel = () => {
    if (!open) return null;
    switch (open.tab) {
      case "categoria":
        return (<><Header title="Categoria" onClear={() => clearAttr("categoria")} />{searchFor("categoria", attrAvail("categoria"))}<AttrList k="categoria" /></>);
      case "lancamentos":
        return (<><Header title="Lançamentos" onClear={() => clearAttr("lancamento")} />{searchFor("lançamento", attrAvail("lancamento"))}<AttrList k="lancamento" /></>);
      case "diferenciais":
        return (<><Header title="Diferenciais" onClear={() => clearAttr("diferenciais")} />{searchFor("diferencial", attrAvail("diferenciais"))}<AttrList k="diferenciais" /></>);
      case "estilos":
        return (<><Header title="Estilos" onClear={() => onChange({ ...filters, category: "Todos" })} />{searchFor("estilo", categories.length)}<ChipList options={categories} value={filters.category} onPick={c => onChange({ ...filters, category: c })} /></>);
      case "linhas":
        return (<><Header title="Linhas" onClear={() => onChange({ ...filters, line: "Todos" })} />{searchFor("linha", visibleLines.length)}<ChipList options={visibleLines} value={filters.line} onPick={l => onChange({ ...filters, line: l })} /></>);
      case "cores":
        return (
          <>
            <Header title="Cores" onClear={() => onChange({ ...filters, colors: [] })} />{searchFor("cor", allColors.length)}
            <div className="p-5 grid grid-cols-6 gap-3">
              {allColors.filter(c => norm(c).includes(norm(query))).map(c => {
                const active = filters.colors.includes(c);
                const bg = colorSwatch[c] || "#94a3b8";
                return (
                  <button key={c} title={c} onClick={() => onChange({ ...filters, colors: active ? filters.colors.filter(x => x !== c) : [...filters.colors, c] })} className="flex flex-col items-center gap-1">
                    <span className={`relative w-8 h-8 rounded-full border-2 ${active ? "border-primary scale-110" : "border-border"}`} style={{ background: bg }}>
                      {active && <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold" style={{ color: bg === "#fff" ? "#111" : "#fff" }}>✓</span>}
                    </span>
                    <span className="text-muted-foreground" style={{ fontSize: "0.62rem" }}>{c}</span>
                  </button>
                );
              })}
            </div>
          </>
        );
      case "mais": {
        if (sub) {
          const item = maisItems.find(i => i.key === sub)!;
          return (<><Header title={item.label} back={() => { setSub(null); setQuery(""); }} onClear={() => clearAttr(sub)} />{searchFor(item.label.toLowerCase(), attrAvail(sub))}<AttrList k={sub} /></>);
        }
        return (
          <>
            <Header title={`Mais (${maisItems.length + 2})`} onClear={clearAll} />
            <FilterSearch key="fs" label="filtro" value={query} onChange={setQuery} />
            <div>
              {!query && (<>
              <div className="px-5 py-3.5 border-b border-border">
                <p className="text-foreground" style={{ fontSize: "0.85rem", fontWeight: 500 }}>Tabela de Preços</p>
                <select
                  value={filters.priceTable}
                  onChange={e => onChange({ ...filters, priceTable: e.target.value })}
                  className="mt-2 w-full px-3 py-2 rounded-lg border border-border bg-card text-foreground outline-none focus:border-primary"
                  style={{ fontSize: "0.82rem" }}
                >
                  {priceTables.map(t => <option key={t.id} value={t.id}>{t.label} — {t.desc}</option>)}
                </select>
              </div>
              <div className="px-5 py-3.5 border-b border-border">
                <p className="text-foreground" style={{ fontSize: "0.85rem", fontWeight: 500 }}>Faixa de Preço de Tabela</p>
                <div className="flex items-center justify-between text-muted-foreground mt-2" style={{ fontSize: "0.72rem" }}>
                  <span>{formatCurrency(priceMin)}</span>
                  <span className="text-foreground" style={{ fontWeight: 600 }}>até {formatCurrency(filters.priceRange[1])}</span>
                </div>
                <input type="range" min={priceMin} max={priceMax} value={filters.priceRange[1]}
                  onChange={e => onChange({ ...filters, priceRange: [priceMin, Number(e.target.value)] })} className="w-full accent-primary" />
              </div>
              </>)}
              {maisItems.filter(i => norm(i.label).includes(norm(query))).map(i => (
                <button key={i.key} onClick={() => { setSub(i.key); setQuery(""); }} className="w-full flex items-center justify-between px-5 py-3.5 border-b border-border last:border-b-0 text-left hover:bg-secondary/50">
                  <span className="text-foreground" style={{ fontSize: "0.85rem", fontWeight: 500 }}>
                    {i.label}
                    {attrCount(i.key) > 0 && <span className="ml-2 px-1.5 rounded-full bg-primary/15 text-primary" style={{ fontSize: "0.62rem", fontWeight: 700 }}>{attrCount(i.key)}</span>}
                  </span>
                  <ChevronRight className="w-4 h-4 text-muted-foreground" />
                </button>
              ))}
            </div>
          </>
        );
      }
    }
  };

  const PANEL_W = 400;
  const barW = barRef.current?.clientWidth ?? 744;
  const panelW = Math.min(PANEL_W, barW - 16);
  const left = open ? Math.max(panelW / 2 + 8, Math.min(open.x, barW - panelW / 2 - 8)) : 0;

  return (
    <div ref={barRef} className="relative flex-shrink-0 border-t border-border bg-card">
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={close} />
          <div
            className="absolute z-40 bottom-full mb-2 bg-card border border-border rounded-xl shadow-2xl overflow-y-auto"
            style={{ width: panelW, left, transform: "translateX(-50%)", maxHeight: "min(60vh, 520px)" }}
          >
            {renderPanel()}
          </div>
        </>
      )}
      <div className="flex items-stretch overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden relative z-40 bg-card">
        {tabs.filter(t => !t.hidden).map(t => {
          const active = open?.tab === t.id;
          return (
            <button
              key={t.id}
              onClick={e => toggleTab(t.id, e.currentTarget)}
              className={`flex-1 min-w-fit px-3 py-3.5 flex items-center justify-center gap-1 uppercase transition-colors ${active ? "text-primary bg-primary/5" : "text-primary/80 hover:text-primary"}`}
              style={{ fontSize: "0.7rem", fontWeight: 600, letterSpacing: "0.04em" }}
            >
              {t.label}
              {t.id === "mais" && <ChevronDown className={`w-3.5 h-3.5 transition-transform ${active ? "rotate-180" : ""}`} />}
              {t.badge > 0 && (
                <span className="ml-1 min-w-4 h-4 px-1 rounded-full bg-primary text-primary-foreground flex items-center justify-center" style={{ fontSize: "0.58rem", fontWeight: 700 }}>{t.badge}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
