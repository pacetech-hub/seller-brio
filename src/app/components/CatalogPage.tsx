import { useRef, useState } from "react";
import { toast } from "sonner";
import {
  Search, Filter, Grid3X3, List, Heart, Star, ShoppingCart,
  X, Package2, Zap, Check, Plus, Store, UserCheck, ScanSearch, Loader2,
  MoreHorizontal, ShoppingBag, Sparkles, TrendingUp, TrendingDown, Leaf, ShieldCheck, Recycle,
} from "lucide-react";
import { products, Product, Client } from "../data/mockData";
import { PriceToggle, usePrice } from "../lib/priceVisibility";
import { ImageSearchDialog } from "./ImageSearchDialog";
import { defaultFilters } from "./LojistaFiltersSidebar";
import { matchAttrs as matchAttrsFn, getAttr, type AttrKey } from "../data/filterAttributes";
import { signatureOf, similarity, type Signature } from "../lib/imageSearch";

import type { CartContext, CartCreator } from "./CartsListPage";

function CartCreatorTag({ createdBy }: { createdBy?: CartCreator }) {
  if (!createdBy) return null;
  const isLojista = createdBy === 'lojista';
  return (
    <span
      className={`inline-flex items-center gap-1 mt-0.5 px-1.5 py-0.5 rounded ${isLojista ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'}`}
      style={{ fontSize: '0.62rem', fontWeight: 600 }}
    >
      {isLojista ? <Store className="w-2.5 h-2.5" /> : <UserCheck className="w-2.5 h-2.5" />}
      {isLojista ? 'Lojista' : 'Representante'}
    </span>
  );
}

type View = 'dashboard' | 'catalog' | 'order-grade' | 'cart' | 'carts' | 'history' | 'marketing' | 'sellout' | 'admin' | 'clients';

interface CatalogFiltersShape {
  search: string;
  line: string;
  category: string;
  colors: string[];
  priceRange: [number, number];
  priceTable: string;
  attrs: Record<string, string[]>;
}


interface CatalogPageProps {
  /** Marcas (product.line) visíveis para o usuário. */
  scopeLines?: string[];
  onNavigate: (view: View) => void;
  onSelectProduct?: (product: Product) => void;
  selectedClient?: Client | null;
  externalFilters?: CatalogFiltersShape;
  onExternalFiltersChange?: (f: CatalogFiltersShape) => void;
  clientCarts?: CartContext[];
  activeCartId?: string | null;
  onPickCart?: (ctx: CartContext) => void;
  onCreateCart?: (name: string) => CartContext | null;
}

const lines = ['Todos', 'Beira Rio', 'Vizzano', 'Moleca', 'Molekinha', 'Molekinho', 'BR Sport', 'Activitta'];
const categories = ['Todos', 'Sapato', 'Sandália', 'Sapatilha', 'Tamanco', 'Botas', 'Tênis', 'Sapato Casual', 'Bolsas', 'Mocassim', 'Clog'];
const collections = ['Todas', 'Inverno 2026', 'Primavera/Verão 2026'];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(s => (
        <Star
          key={s}
          className={`w-3 h-3 ${s <= Math.round(rating) ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/30'}`}
        />
      ))}
      <span className="text-muted-foreground ml-1" style={{ fontSize: '0.68rem' }}>{rating}</span>
    </div>
  );
}

function GradeCompact({ product, onAdd, onClose }: {
  product: Product; onAdd: (qtys: Record<string, number>) => void; onClose?: () => void;
}) {
  const { fmt } = usePrice();
  const sizes = Object.keys(product.grades);
  const [qtys, setQtys] = useState<Record<string, number>>(
    Object.fromEntries(sizes.map(s => [s, 0]))
  );
  const total = Object.values(qtys).reduce((a, b) => a + b, 0);
  const subtotal = total * product.price;
  const set = (s: string, v: number) => setQtys(q => ({ ...q, [s]: Math.max(0, v) }));

  return (
    <div className="px-3 pb-3 pt-2 border-t border-border bg-secondary/30">
      <div className="flex items-center justify-between mb-2">
        <p className="text-foreground" style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
          Grade
        </p>
        {onClose && (
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-0.5">
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
      <div className="space-y-1">
        {sizes.map(s => (
          <div key={s} className="flex items-center justify-between bg-white/50 rounded-md px-2 py-1">
            <div className="flex items-center gap-2">
              <span className="text-foreground" style={{ fontSize: '0.78rem', fontWeight: 600 }}>Nº {s}</span>
              <span className="text-emerald-600" style={{ fontSize: '0.65rem' }}>{product.grades[s]} disp.</span>
            </div>
            <div className="flex items-center gap-1">
              <button onClick={() => set(s, qtys[s] - 1)} className="w-5 h-5 rounded bg-secondary text-foreground hover:bg-secondary/70 flex items-center justify-center" style={{ fontSize: '0.7rem', lineHeight: 1 }}>−</button>
              <input
                type="number"
                value={qtys[s]}
                onChange={e => set(s, Number(e.target.value) || 0)}
                className="w-8 text-center bg-transparent text-foreground outline-none"
                style={{ fontSize: '0.72rem', fontWeight: 600 }}
              />
              <button onClick={() => set(s, qtys[s] + 1)} className="w-5 h-5 rounded bg-secondary text-foreground hover:bg-secondary/70 flex items-center justify-center" style={{ fontSize: '0.7rem', lineHeight: 1 }}>+</button>
            </div>
          </div>
        ))}
      </div>
      <div className="flex items-center justify-between mt-2 mb-2">
        <span className="text-muted-foreground" style={{ fontSize: '0.7rem' }}>
          {total} {total === 1 ? 'par' : 'pares'}
        </span>
        <span className="text-foreground mono" style={{ fontSize: '0.85rem', fontWeight: 700 }}>{fmt(subtotal)}</span>
      </div>
      <button
        onClick={() => onAdd(qtys)}
        disabled={total === 0}
        className="w-full px-3 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-40 flex items-center justify-center gap-1.5"
        style={{ fontSize: '0.78rem', fontWeight: 600 }}
      >
        <ShoppingCart className="w-3.5 h-3.5" /> Adicionar
      </button>
    </div>
  );
}

function GradeInline({ product, onAdd, onClose }: {
  product: Product; onAdd: (qtys: Record<string, number>) => void; onClose?: () => void;
}) {
  const { fmt } = usePrice();
  const sizes = Object.keys(product.grades);
  const [qtys, setQtys] = useState<Record<string, number>>(
    Object.fromEntries(sizes.map(s => [s, 0]))
  );
  const total = Object.values(qtys).reduce((a, b) => a + b, 0);
  const subtotal = total * product.price;
  const set = (s: string, v: number) => setQtys(q => ({ ...q, [s]: Math.max(0, v) }));

  const colCount = sizes.length;
  const gridTemplate = `90px repeat(${colCount}, minmax(0, 1fr)) 60px`;

  return (
    <div className="px-3 pb-3 pt-2 border-t border-border bg-secondary/30">
      <div className="flex items-center justify-between mb-2">
        <p className="text-foreground" style={{ fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.04em', textTransform: 'uppercase' }}>
          Grade
        </p>
        {onClose && (
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-0.5">
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="bg-white border border-border rounded-lg overflow-hidden">
        <div className="grid items-center bg-secondary/60 border-b border-border" style={{ gridTemplateColumns: gridTemplate }}>
          <div className="px-2 py-1.5 text-muted-foreground" style={{ fontSize: '0.62rem', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Numeração</div>
          {sizes.map(s => (
            <div key={s} className="px-1 py-1.5 text-center text-foreground" style={{ fontSize: '0.72rem', fontWeight: 600 }}>Nº {s}</div>
          ))}
          <div className="px-1 py-1.5 text-center text-muted-foreground" style={{ fontSize: '0.62rem', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Total</div>
        </div>

        <div className="grid items-center border-b border-border" style={{ gridTemplateColumns: gridTemplate }}>
          <div className="px-2 py-1.5 text-muted-foreground" style={{ fontSize: '0.62rem', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Estoque</div>
          {sizes.map(s => (
            <div key={s} className="px-1 py-1.5 text-center text-emerald-600" style={{ fontSize: '0.72rem', fontWeight: 600 }}>{product.grades[s]}</div>
          ))}
          <div className="px-1 py-1.5 text-center text-muted-foreground" style={{ fontSize: '0.7rem' }}>
            {Object.values(product.grades).reduce((a, b) => a + b, 0)}
          </div>
        </div>

        <div className="grid items-center" style={{ gridTemplateColumns: gridTemplate }}>
          <div className="px-2 py-1.5 text-muted-foreground" style={{ fontSize: '0.62rem', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Quantidade</div>
          {sizes.map(s => (
            <div key={s} className="px-1 py-1.5 flex items-center justify-center gap-0.5">
              <button onClick={() => set(s, qtys[s] - 1)} className="w-4 h-4 rounded bg-secondary text-foreground hover:bg-secondary/70 flex items-center justify-center" style={{ fontSize: '0.7rem', lineHeight: 1 }}>−</button>
              <input
                type="number"
                value={qtys[s]}
                onChange={e => set(s, Number(e.target.value) || 0)}
                className="w-8 text-center bg-transparent text-foreground outline-none"
                style={{ fontSize: '0.72rem', fontWeight: 600 }}
              />
              <button onClick={() => set(s, qtys[s] + 1)} className="w-4 h-4 rounded bg-secondary text-foreground hover:bg-secondary/70 flex items-center justify-center" style={{ fontSize: '0.7rem', lineHeight: 1 }}>+</button>
            </div>
          ))}
          <div className="px-1 py-1.5 text-center text-foreground mono" style={{ fontSize: '0.78rem', fontWeight: 700 }}>{total}</div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 mt-2 mb-1">
        <span className="text-muted-foreground" style={{ fontSize: '0.7rem' }}>
          {total} {total === 1 ? 'par' : 'pares'} · <span className="text-foreground mono" style={{ fontSize: '0.85rem', fontWeight: 700 }}>{fmt(subtotal)}</span>
        </span>
        <button
          onClick={() => onAdd(qtys)}
          disabled={total === 0}
          className="px-4 py-2 rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-40 flex items-center gap-1.5"
          style={{ fontSize: '0.78rem', fontWeight: 600 }}
        >
          <ShoppingCart className="w-3.5 h-3.5" /> Adicionar
        </button>
      </div>
    </div>
  );
}

function ProductCard({ product, onOrder, onQuickBuy, onOpenDetail, onToggleFav, viewMode, gradeOpen, onAddGrade, onCloseGrade }: {
  product: Product;
  onOrder: () => void;
  onQuickBuy: () => void;
  onOpenDetail: () => void;
  onToggleFav: () => void;
  viewMode: 'grid' | 'list';
  gradeOpen: boolean;
  onAddGrade: (qtys: Record<string, number>) => void;
  onCloseGrade: () => void;
}) {
  const { fmt } = usePrice();
  const [imgError, setImgError] = useState(false);

  const availColor = {
    'disponível': 'text-emerald-400 bg-emerald-400/10',
    'baixo estoque': 'text-amber-400 bg-amber-400/10',
    'esgotado': 'text-red-400 bg-red-400/10',
  }[product.availability];

  if (viewMode === 'list') {
    return (
      <div className="bg-white border border-border rounded-xl overflow-hidden hover:border-border/60 transition-colors group">
        <div className="p-4 flex items-center gap-4">
          <button onClick={onOpenDetail} className="w-20 h-20 rounded-lg overflow-hidden bg-white flex-shrink-0">
            {!imgError ? (
              <img src={product.image} alt={product.name} className="w-full h-full object-cover" onError={() => setImgError(true)} />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Package2 className="w-6 h-6 text-muted-foreground/40" />
              </div>
            )}
          </button>
          <div className="flex-1 min-w-0 cursor-pointer" onClick={onOpenDetail}>
            <div className="flex items-start gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-muted-foreground" style={{ fontSize: '0.7rem', fontWeight: 500 }}>{product.reference}</p>
                <p className="text-foreground" style={{ fontSize: '0.9rem', fontWeight: 600 }}>{product.name}</p>
                <p className="text-muted-foreground" style={{ fontSize: '0.75rem' }}>{product.line} · {product.category} · {product.collection}</p>
              </div>
              <StarRating rating={product.rating} />
            </div>
            <div className="flex items-center gap-3 mt-2">
              <span className={`px-2 py-0.5 rounded-full ${availColor}`} style={{ fontSize: '0.65rem', fontWeight: 600 }}>{product.availability}</span>
              <span className="text-muted-foreground" style={{ fontSize: '0.72rem' }}>{product.material}</span>
              <span className="text-muted-foreground" style={{ fontSize: '0.72rem' }}>{product.soldUnits.toLocaleString('pt-BR')} vendidos</span>
            </div>
          </div>
          <div className="text-right flex-shrink-0 space-y-2">
            <div>
              <p className="text-foreground mono" style={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '-0.01em' }}>{fmt(product.price)}</p>
              <p className="text-muted-foreground line-through" style={{ fontSize: '0.75rem' }}>{fmt(product.priceRetail)}</p>
              <p className="text-primary" style={{ fontSize: '0.65rem', fontWeight: 600 }}>+ IVA</p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={onToggleFav} className={`p-2 rounded-lg border border-border transition-colors ${product.isFavorite ? 'text-red-400 border-red-400/30 bg-red-400/10' : 'text-muted-foreground hover:text-red-400'}`}>
                <Heart className={`w-3.5 h-3.5 ${product.isFavorite ? 'fill-red-400' : ''}`} />
              </button>
              <button
                onClick={onQuickBuy}
                disabled={product.availability === 'esgotado'}
                className="px-4 py-1.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-40 flex items-center gap-1.5"
                style={{ fontSize: '0.78rem', fontWeight: 600 }}
              >
                <Zap className="w-3.5 h-3.5" /> Grade
              </button>
            </div>
          </div>
        </div>
        {gradeOpen && (
          <GradeCompact product={product} onAdd={onAddGrade} onClose={onCloseGrade} />
        )}
      </div>
    );
  }

  return (
    <div className="bg-white border border-border rounded-xl overflow-hidden hover:border-border/60 transition-all group hover:shadow-xl hover:shadow-black/20 hover:-translate-y-0.5">
      <button onClick={onOpenDetail} className="relative w-full pt-[80%] bg-white overflow-hidden mb-[-12px] block">
        {!imgError ? (
          <img
            src={product.image}
            alt={product.name}
            className="absolute inset-0 w-full h-full object-contain object-bottom px-2 pt-2"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Package2 className="w-10 h-10 text-muted-foreground/30" />
          </div>
        )}
        <span
          onClick={(e) => { e.stopPropagation(); onToggleFav(); }}
          className={`absolute top-3 right-3 p-1.5 rounded-full border transition-colors cursor-pointer ${product.isFavorite ? 'bg-red-50 border-red-200 text-red-400' : 'bg-white/80 border-gray-200 text-gray-400 hover:text-red-400'}`}
        >
          <Heart className={`w-3.5 h-3.5 ${product.isFavorite ? 'fill-red-400' : ''}`} />
        </span>
      </button>

      <div className="relative p-3 cursor-pointer" onClick={onOpenDetail}>
        <span className={`inline-block px-2 py-0.5 rounded-full mb-2 ${availColor}`} style={{ fontSize: '0.62rem', fontWeight: 600 }}>
          {product.availability}
        </span>
        <p className="text-muted-foreground" style={{ fontSize: '0.68rem', fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}>{product.line} · {product.reference}</p>
        <p className="text-foreground mt-0.5 truncate" style={{ fontSize: '0.95rem', fontWeight: 600 }}>{product.name}</p>
        <p className="text-muted-foreground" style={{ fontSize: '0.75rem' }}>{product.material}</p>

        <div className="flex items-center justify-between mt-2">
          <StarRating rating={product.rating} />
          <span className="text-muted-foreground" style={{ fontSize: '0.68rem' }}>{product.soldUnits.toLocaleString('pt-BR')} un.</span>
        </div>

        <div className="flex items-center justify-between mt-3 pt-3 pr-12 border-t border-border">
          <div>
            <p className="text-foreground mono" style={{ fontSize: '1rem', fontWeight: 700 }}>{fmt(product.price)}</p>
            <p className="text-muted-foreground line-through" style={{ fontSize: '0.72rem' }}>{fmt(product.priceRetail)}</p>
            <p className="text-primary" style={{ fontSize: '0.62rem', fontWeight: 600 }}>+ IVA</p>
          </div>
          <div className="flex items-center gap-1.5">
            {product.colors.slice(0, 3).map(color => (
              <span key={color} className="text-muted-foreground" style={{ fontSize: '0.62rem' }}>
                {color === product.colors[0] ? color : '·'}
              </span>
            ))}
            {product.colors.length > 1 && (
              <span className="text-muted-foreground" style={{ fontSize: '0.62rem' }}>+{product.colors.length - 1}</span>
            )}
          </div>
        </div>
        <button
          type="button"
          aria-label="Grade"
          title="Grade"
          disabled={product.availability === 'esgotado'}
          onClick={(e) => { e.stopPropagation(); onQuickBuy(); }}
          className="absolute right-3 bottom-3 w-10 h-10 rounded-full bg-primary text-primary-foreground shadow-lg flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:pointer-events-none"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {gradeOpen && (
        <GradeCompact product={product} onAdd={onAddGrade} onClose={onCloseGrade} />
      )}
    </div>
  );
}


function fakeEan(p: Product) {
  let h = 7;
  for (const ch of p.id + p.reference) h = (h * 31 + ch.charCodeAt(0)) % 1000000007;
  return '7909' + String(h).padStart(9, '0').slice(0, 9);
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-b border-border pb-2">
      <p className="text-muted-foreground" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
      <p className="text-foreground mt-0.5" style={{ fontSize: '0.85rem', fontWeight: 500 }}>{value || '-'}</p>
    </div>
  );
}

const diffInfo: Record<string, { icon: React.ComponentType<{ className?: string }>; text: string }> = {
  'Conforto': { icon: Sparkles, text: 'Palmilha com espuma super macia que garante maciez e bem-estar ao caminhar.' },
  'Vegano': { icon: Leaf, text: 'Materiais de origem não animal, produzidos com mais cuidado com o meio ambiente.' },
  'Antibacteriano': { icon: ShieldCheck, text: 'Forração que absorve a umidade dos pés e reduz a propagação de bactérias.' },
  'Reciclável': { icon: Recycle, text: 'Componentes pensados para reaproveitamento e menor impacto ambiental.' },
};

function ProductDetailModal({ product, scoped, favoriteIds, onClose, onAddGrade, onToggleFav }: {
  product: Product; scoped: Product[]; favoriteIds: Set<string>; onClose: () => void;
  onAddGrade: (p: Product, qtys: Record<string, number>) => void;
  onToggleFav: (p: Product) => void;
}) {
  const { fmt } = usePrice();
  const [cur, setCur] = useState(product);
  const [tab, setTab] = useState<'cores' | 'angulos'>('cores');
  const [thumb, setThumb] = useState(0);
  const [moreInfo, setMoreInfo] = useState(false);
  const [gradeOpen, setGradeOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [listSearch, setListSearch] = useState('');
  const [gradeFor, setGradeFor] = useState<Product | null>(null);

  const goTo = (p: Product) => { setCur(p); setThumb(0); setTab('cores'); setMoreInfo(false); setGradeOpen(false); setListOpen(false); setGradeFor(null); };
  const baseImages = cur.images?.length ? cur.images : [cur.image];
  // Sem outras cores/ângulos cadastrados, repete a imagem para preencher a coluna.
  const thumbs: { img: string; label: string }[] = tab === 'cores'
    ? (cur.colors.length > 1
        ? cur.colors.map((c, i) => ({ img: baseImages[i % baseImages.length], label: c }))
        : Array.from({ length: 5 }, () => ({ img: baseImages[0], label: cur.colors[0] ?? '' })))
    : Array.from({ length: 5 }, (_, i) => ({ img: baseImages[i % baseImages.length], label: `Ângulo ${i + 1}` }));
  const safeThumb = Math.min(thumb, thumbs.length - 1);
  const mainImg = thumbs[safeThumb].img;
  const color = tab === 'cores' ? thumbs[safeThumb].label : cur.colors[0];
  const isFav = favoriteIds.has(cur.id);
  const related = scoped
    .filter(p => p.id !== cur.id && p.category === cur.category)
    .sort((a, b) => (a.line === cur.line ? -1 : 0) - (b.line === cur.line ? -1 : 0) || b.soldUnits - a.soldUnits);
  const ranking = related.slice(0, 3);
  const listItems = [cur, ...related].slice(0, 12).filter(p =>
    `${p.reference} ${p.name} ${p.line}`.toLowerCase().includes(listSearch.toLowerCase()));
  const attr = (k: AttrKey) => getAttr(cur, k).join(', ');
  const sizes = Object.keys(cur.grades).map(Number).sort((a, b) => a - b);
  const isLaunch = getAttr(cur, 'lancamento').includes('Lançamento do mês');
  const isTop = cur.soldUnits > 900;
  // Inteligência de venda (simulada): determinística por produto.
  const hh = (salt: string) => { let h = 0; for (const ch of cur.id + salt) h = (h * 31 + ch.charCodeAt(0)) % 1000; return h / 1000; };
  const pares30 = Math.max(120, Math.round(cur.soldUnits * (0.22 + hh('p') * 0.12) / 10) * 10);
  const growth = Math.round(-6 + hh('g') * 24);
  const mixRank = 1 + scoped.filter(p => p.line === cur.line && p.soldUnits > cur.soldUnits).length;
  const regiao = ['Sul', 'Sudeste', 'Nordeste', 'Centro-Oeste'][Math.floor(hh('r') * 4)];
  const sugestaoIA = growth >= 10
    ? `Giro alto nas lojas da região ${regiao}. Ofereça este modelo no próximo pedido.`
    : growth >= 0
      ? `Giro estável nas lojas da região ${regiao}. Mantenha este modelo na reposição.`
      : `Giro em queda nas lojas da região ${regiao}. Considere oferecer em condição promocional.`;
  const diffs = Array.from(new Set([...getAttr(cur, 'diferenciais'), 'Conforto', 'Antibacteriano'])).filter(d => diffInfo[d]).slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70" onClick={onClose}>
      <div className="relative bg-card border border-border rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-5 py-3 border-b border-border">
          <p className="text-muted-foreground" style={{ fontSize: '0.72rem', fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{cur.line} · {cur.reference}</p>
          <div className="flex items-center gap-1">
            <PriceToggle className="w-7 h-7 mr-1" />
            <button onClick={() => setListOpen(true)} className="text-muted-foreground hover:text-foreground p-1" aria-label="Produtos relacionados"><MoreHorizontal className="w-4 h-4" /></button>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1" aria-label="Fechar"><X className="w-4 h-4" /></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Galeria + miniaturas */}
          <div className="p-4 grid grid-cols-[1fr_96px] gap-4 bg-gray-50">
            <div>
              <div className="relative w-full pt-[62%] bg-white rounded-xl overflow-hidden">
                <img src={mainImg} alt={cur.name} className="absolute inset-0 w-full h-full object-contain p-4" />
                <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
                  {isLaunch && <span className="px-2 py-0.5 rounded-full bg-primary/15 text-primary" style={{ fontSize: '0.62rem', fontWeight: 600 }}>Lançamento</span>}
                  {isTop && <span className="px-2 py-0.5 rounded-full bg-secondary text-foreground" style={{ fontSize: '0.62rem', fontWeight: 600 }}>Mais vendidos</span>}
                </div>
                <button onClick={() => onToggleFav(cur)} aria-label="Favoritar"
                  className={`absolute top-3 left-3 p-1.5 rounded-full border transition-colors ${isFav ? 'bg-red-50 border-red-200 text-red-400' : 'bg-white/80 border-gray-200 text-gray-400 hover:text-red-400'}`}>
                  <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-red-400' : ''}`} />
                </button>
              </div>
              <div className="flex justify-center mt-2.5">
                <div className="inline-flex rounded-md overflow-hidden border border-border bg-card" style={{ fontSize: '0.72rem', fontWeight: 600 }}>
                  {(['cores', 'angulos'] as const).map(t => (
                    <button key={t} onClick={() => { setTab(t); setThumb(0); }}
                      className={`px-3 py-1 ${tab === t ? 'bg-primary text-primary-foreground' : 'text-primary'}`}>
                      {t === 'cores' ? 'Cores' : 'Ângulos'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-center gap-1.5 mt-2">
                {thumbs.map((_, i) => (
                  <button key={i} onClick={() => setThumb(i)} aria-label={`Imagem ${i + 1}`}
                    className={`w-1.5 h-1.5 rounded-full ${i === safeThumb ? 'bg-foreground/70' : 'bg-foreground/20'}`} />
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2 overflow-y-auto" style={{ maxHeight: 330 }}>
              {thumbs.map((t, i) => (
                <button key={i} onClick={() => setThumb(i)} title={t.label}
                  className={`flex-shrink-0 w-full h-16 bg-white rounded-lg border-2 transition-colors ${i === safeThumb ? 'border-primary' : 'border-transparent hover:border-border'}`}>
                  <img src={t.img} alt={t.label} className="w-full h-full object-contain p-1" />
                </button>
              ))}
            </div>
          </div>

          {/* Título, descrição, adicionar e preços */}
          <div className="p-5 grid grid-cols-1 md:grid-cols-[1fr_auto_240px] gap-5">
            <div>
              <h2 className="text-foreground uppercase" style={{ fontSize: '1.1rem', fontWeight: 700, letterSpacing: '-0.01em' }}>{cur.name}</h2>
              <p className="text-muted-foreground mt-0.5" style={{ fontSize: '0.78rem' }}>{cur.reference} · Cor: <span className="text-foreground">{color}</span></p>
              <div className="flex items-center gap-3 mt-2">
                <StarRating rating={cur.rating} />
                <span className="text-muted-foreground" style={{ fontSize: '0.75rem' }}>{cur.soldUnits.toLocaleString('pt-BR')} vendidos</span>
              </div>
              <p className="text-foreground mt-3" style={{ fontSize: '0.85rem', lineHeight: 1.6 }}>{cur.description}</p>
            </div>
            <div className="hidden md:block w-px bg-border" />
            <div>
              <button onClick={() => setGradeOpen(v => !v)} disabled={cur.availability === 'esgotado'}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-40"
                style={{ fontSize: '0.85rem', fontWeight: 700 }}>
                <Plus className="w-4 h-4" /> ADICIONAR
              </button>
              <div className="flex items-end justify-between mt-3">
                <div>
                  <p className="text-muted-foreground" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Preço</p>
                  <p className="text-foreground mono" style={{ fontSize: '1.4rem', fontWeight: 700, letterSpacing: '-0.02em' }}>{fmt(cur.price)}</p>
                  <p className="text-primary" style={{ fontSize: '0.62rem', fontWeight: 600 }}>+ IVA</p>
                </div>
                <div className="text-right">
                  <p className="text-muted-foreground" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Preço PDV</p>
                  <p className="text-muted-foreground mono" style={{ fontSize: '1.1rem', fontWeight: 600 }}>{fmt(cur.priceRetail)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Inteligência de venda */}
          <div className="px-5 pb-5">
            <div className="rounded-xl border border-primary/25 bg-primary/5 p-4">
              <p className="flex items-center gap-1.5 text-primary" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                <Sparkles className="w-4 h-4" /> Inteligência de venda · últimos 30 dias
              </p>
              <p className="mt-3 text-foreground" style={{ fontSize: '0.85rem' }}>
                <span className="mono" style={{ fontSize: '1.1rem', fontWeight: 700 }}>{pares30.toLocaleString('pt-BR')} pares</span>
                <span className="text-muted-foreground ml-2">vendidos nas lojas</span>
              </p>
              <p className="mt-2 flex items-center gap-3 flex-wrap" style={{ fontSize: '0.85rem' }}>
                <span className={`inline-flex items-center gap-1 ${growth >= 0 ? 'text-emerald-600' : 'text-amber-600'}`} style={{ fontWeight: 700 }}>
                  {growth >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  {growth >= 0 ? '+' : ''}{growth}% vs. mês anterior
                </span>
                <span className="text-muted-foreground">{mixRank}º do mix {cur.line}</span>
              </p>
              <p className="mt-3 text-muted-foreground" style={{ fontSize: '0.78rem', lineHeight: 1.5 }}>
                Sugestão da IA: {sugestaoIA}
              </p>
            </div>
          </div>

          {/* Diferenciais */}
          {diffs.length > 0 && (
            <div className="px-5 pb-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
              {diffs.map(d => {
                const I = diffInfo[d].icon;
                return (
                  <div key={d} className="text-center px-2">
                    <span className="inline-flex w-11 h-11 rounded-full bg-primary/10 text-primary items-center justify-center"><I className="w-5 h-5" /></span>
                    <p className="text-foreground mt-2" style={{ fontSize: '0.85rem', fontWeight: 600 }}>{d}</p>
                    <p className="text-muted-foreground mt-1" style={{ fontSize: '0.75rem', lineHeight: 1.5 }}>{diffInfo[d].text}</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Ranking */}
          <div className="px-5 pb-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-muted-foreground" style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Ranking</p>
              <button onClick={() => setListOpen(true)} className="text-primary underline underline-offset-2" style={{ fontSize: '0.7rem', fontWeight: 600 }}>MAIS DETALHES</button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {ranking.map(p => (
                <button key={p.id} onClick={() => goTo(p)} className="bg-white border border-border rounded-lg p-2 text-center hover:border-primary transition-colors">
                  <img src={p.image} alt={p.name} className="w-full h-16 object-contain" />
                  <span className="block text-muted-foreground mt-1" style={{ fontSize: '0.65rem' }}>{p.reference}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Ficha técnica */}
          <div className="px-5 pb-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-foreground" style={{ fontSize: '1rem', fontWeight: 700 }}>Ficha Técnica</p>
              <button onClick={() => setMoreInfo(v => !v)} className="text-primary underline underline-offset-2" style={{ fontSize: '0.7rem', fontWeight: 600 }}>
                {moreInfo ? 'MENOS INFORMAÇÕES' : 'MAIS INFORMAÇÕES'}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-3">
              <Spec label="Marca" value={cur.line} />
              <Spec label="Filial produção" value="MT" />
              <Spec label="Tipo" value={attr('tipo') === 'Bolsa' ? 'Bolsas' : 'Calçados'} />
              <Spec label="Estilo" value={cur.category} />
              <Spec label="Grade" value={`${sizes[0]} - ${sizes[sizes.length - 1]}`} />
              <Spec label="Linha" value={cur.line} />
              <Spec label="Referência" value={cur.name} />
              <Spec label="Cabedal" value={attr('cabedais')} />
              <Spec label="Cor" value={color} />
              <Spec label="Lançamento" value={isLaunch ? 'S' : 'N'} />
              <Spec label="Coleção" value={cur.collection} />
              <Spec label="Personalização" value="S" />
              <Spec label="Data embarque" value="31/10/2026" />
              <Spec label="Detalhes" value={attr('detalhes')} />
              <Spec label="Características" value={attr('caracteristicas')} />
              <Spec label="EAN13" value={fakeEan(cur)} />
              {moreInfo && (<>
                <Spec label="Segmento" value={attr('segmento')} />
                <Spec label="Categoria" value={attr('categoria')} />
                <Spec label="Modelo" value={attr('modelos')} />
                <Spec label="Diferenciais" value={attr('diferenciais')} />
                <Spec label="Altura" value={attr('altura')} />
                <Spec label="Bico" value={attr('bico')} />
                <Spec label="Construção" value={attr('construcao')} />
                <Spec label="Previsão de faturamento" value={attr('faturamento')} />
              </>)}
            </div>
          </div>
        </div>

        {gradeOpen && (
          <div className="border-t border-border max-h-[45%] overflow-y-auto">
            <GradeInline key={cur.id} product={cur} onAdd={(q) => onAddGrade(cur, q)} />
          </div>
        )}

        {/* Painel Produtos (n) */}
        {listOpen && (
          <div className="absolute inset-0 z-10 flex">
            <div className="w-[78%] max-w-sm bg-card h-full flex flex-col shadow-2xl border-r border-border">
              <div className="flex items-center justify-between px-4 h-12 border-b border-border flex-shrink-0">
                <button onClick={() => { setListOpen(false); setGradeFor(null); }} className="text-muted-foreground hover:text-foreground p-1 -ml-1" aria-label="Fechar lista"><X className="w-4 h-4" /></button>
                <p className="text-foreground" style={{ fontSize: '0.9rem', fontWeight: 700 }}>Produtos({listItems.length})</p>
                <span className="w-6" />
              </div>
              <div className="px-3 py-3 border-b border-border flex-shrink-0">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
                  <input value={listSearch} onChange={e => setListSearch(e.target.value)} placeholder="Buscar"
                    className="w-full pl-8 pr-3 py-2 rounded-md bg-secondary/40 border border-border text-foreground outline-none focus:border-primary" style={{ fontSize: '0.78rem' }} />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                {listItems.map(p => (
                  <div key={p.id} className="px-4 py-4 border-b border-border">
                    <div className="flex items-start gap-3">
                      <button onClick={() => goTo(p)} className="w-16 h-12 flex-shrink-0 bg-white rounded"><img src={p.image} alt={p.name} className="w-full h-full object-contain" /></button>
                      <button onClick={() => goTo(p)} className="flex-1 min-w-0 text-left text-foreground" style={{ fontSize: '0.78rem', fontWeight: 600 }}>
                        {p.reference} - {p.name.replace(/ (Feminino|Masculino) .*/, '')} - {p.colors[0]}
                      </button>
                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <button aria-label="Grade" className="hover:text-primary" onClick={() => setGradeFor(gradeFor?.id === p.id ? null : p)}><ShoppingBag className="w-4 h-4" /></button>
                          <button aria-label="Favoritar" className={favoriteIds.has(p.id) ? 'text-red-400' : 'hover:text-red-400'} onClick={() => onToggleFav(p)}><Heart className={`w-4 h-4 ${favoriteIds.has(p.id) ? 'fill-red-400' : ''}`} /></button>
                        </div>
                        <span className="text-foreground mono" style={{ fontSize: '0.9rem', fontWeight: 700 }}>{fmt(p.price)}</span>
                      </div>
                    </div>
                    <p className="text-foreground mt-3" style={{ fontSize: '0.78rem' }}>{p.name}</p>
                    <div className="grid grid-cols-2 gap-x-2 mt-1.5 text-muted-foreground" style={{ fontSize: '0.72rem', lineHeight: 1.7 }}>
                      <span>Marca: <span className="text-foreground">{p.line}</span></span>
                      <span>Tipo: <span className="text-foreground">{p.category}</span></span>
                      <span className="col-span-2">Filial Produção: <span className="text-foreground">MT - 88.379.771/0002-63</span></span>
                      <span className="col-span-2">Coleção: <span className="text-foreground">{p.collection}</span></span>
                    </div>
                    {gradeFor?.id === p.id && (
                      <div className="mt-3 -mx-4 border-t border-border">
                        <GradeInline product={p} onAdd={(q) => onAddGrade(p, q)} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex-1 bg-black/40" onClick={() => { setListOpen(false); setGradeFor(null); }} />
          </div>
        )}
      </div>
    </div>
  );
}

export function CatalogPage({ scopeLines, onNavigate, externalFilters, onExternalFiltersChange, clientCarts, activeCartId, onPickCart, onCreateCart }: CatalogPageProps) {
  const usingExternal = !!externalFilters;
  const [internalSearch, setInternalSearch] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [selectedLine, setSelectedLine] = useState('Todos');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [selectedCollection, setSelectedCollection] = useState('Todas');
  const [sortBy, setSortBy] = useState('relevância');
  const [showFilters, setShowFilters] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(
    new Set(products.filter(p => p.isFavorite).map(p => p.id))
  );
  const [gradeOpenId, setGradeOpenId] = useState<string | null>(null);
  const [detailProduct, setDetailProduct] = useState<Product | null>(null);
  // Busca por imagem
  const fileInputRef = useRef<HTMLInputElement>(null);
  const productSigs = useRef<Map<string, Signature>>(new Map());
  const [uploadUrl, setUploadUrl] = useState<string | null>(null);
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [imageSearching, setImageSearching] = useState(false);
  const [imageQuery, setImageQuery] = useState<{ url: string; brands: string[]; scores: Record<string, number> } | null>(null);

  const handleImageFile = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Selecione um arquivo de imagem.'); return; }
    if (uploadUrl) URL.revokeObjectURL(uploadUrl);
    setUploadUrl(URL.createObjectURL(file));
    setImageDialogOpen(true);
  };

  const runImageSearch = async (brands: string[]) => {
    if (!uploadUrl) return;
    setImageDialogOpen(false);
    setImageSearching(true);
    try {
      const query = await signatureOf(uploadUrl);
      const scores: Record<string, number> = {};
      for (const p of scopedProducts.filter(pr => brands.includes(pr.line))) {
        let sig = productSigs.current.get(p.id);
        if (!sig) { sig = await signatureOf(p.image); productSigs.current.set(p.id, sig); }
        scores[p.id] = similarity(query, sig);
      }
      setImageQuery({ url: uploadUrl, brands, scores });
      setSearch('');
      toast.success('Produtos semelhantes ordenados por similaridade.');
    } catch {
      toast.error('Não foi possível analisar a imagem.');
    } finally {
      setImageSearching(false);
    }
  };
  const clearImageSearch = () => {
    setImageQuery(null);
    setUploadUrl(null);
  };
  // Multi-cart picker
  const multiCartEnabled = Array.isArray(clientCarts);
  const [pendingAdd, setPendingAdd] = useState<{ product: Product; qtys: Record<string, number> } | null>(null);
  const [confirmAdd, setConfirmAdd] = useState<{ product: Product; qtys: Record<string, number>; selectedCartId: string } | null>(null);
  const [creatingNewName, setCreatingNewName] = useState('');
  const [creatingMode, setCreatingMode] = useState(false);

  const commitAdd = (p: Product, qtys: Record<string, number>, cartName?: string) => {
    const total = Object.values(qtys).reduce((a, b) => a + b, 0);
    setGradeOpenId(null);
    toast.success(`${total} ${total === 1 ? 'par' : 'pares'} de ${p.name} adicionados${cartName ? ` em "${cartName}"` : ''}`);
  };
  const addGrade = (p: Product, qtys: Record<string, number>) => {
    const total = Object.values(qtys).reduce((a, b) => a + b, 0);
    if (total === 0) return;
    if (multiCartEnabled) {
      // Se já tem carrinho ativo, confirma antes de adicionar
      if (activeCartId) {
        setConfirmAdd({ product: p, qtys, selectedCartId: activeCartId });
        setGradeOpenId(null);
        return;
      }
      // Se não tem nenhum carrinho pro cliente, cria um automaticamente
      if (!clientCarts || clientCarts.length === 0) {
        const ctx = onCreateCart?.('Novo carrinho');
        commitAdd(p, qtys, ctx?.cartName);
        return;
      }
      // Se tem carrinhos mas nenhum ativo, mostra o picker
      setPendingAdd({ product: p, qtys });
      setCreatingMode(false);
      setCreatingNewName('');
      return;
    }
    commitAdd(p, qtys);
  };
  const goGrade = () => {
    setGradeOpenId(null);
    setDetailProduct(null);
    onNavigate('order-grade');
  };


  const search = usingExternal ? externalFilters!.search : internalSearch;
  const setSearch = (v: string) => {
    if (usingExternal && onExternalFiltersChange) onExternalFiltersChange({ ...externalFilters!, search: v });
    else setInternalSearch(v);
  };
  const effLine = usingExternal ? externalFilters!.line : selectedLine;
  const effCategory = usingExternal ? externalFilters!.category : selectedCategory;
  const effColors = usingExternal ? externalFilters!.colors : [];
  const effPriceRange = usingExternal ? externalFilters!.priceRange : null;

  const scopedProducts = scopeLines ? products.filter(p => scopeLines.includes(p.line)) : products;
  const filtered = scopedProducts.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.reference.toLowerCase().includes(search.toLowerCase()) ||
      p.line.toLowerCase().includes(search.toLowerCase());
    const matchLine = effLine === 'Todos' || p.line === effLine;
    const matchCat = effCategory === 'Todos' || p.category === effCategory;
    const matchCol = usingExternal || selectedCollection === 'Todas' || p.collection === selectedCollection;
    const matchColors = effColors.length === 0 || p.colors.some(c => effColors.includes(c));
    const matchPrice = !effPriceRange || (p.price >= effPriceRange[0] && p.price <= effPriceRange[1]);
    const matchImage = !imageQuery || p.id in imageQuery.scores;
    const matchAttrs = !usingExternal || matchAttrsFn(p, externalFilters!.attrs ?? {});
    return matchAttrs && matchSearch && matchLine && matchCat && matchCol && matchColors && matchPrice && matchImage;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (imageQuery) return (imageQuery.scores[b.id] ?? 0) - (imageQuery.scores[a.id] ?? 0);
    if (sortBy === 'preço ↑') return a.price - b.price;
    if (sortBy === 'preço ↓') return b.price - a.price;
    if (sortBy === 'mais vendidos') return b.soldUnits - a.soldUnits;
    if (sortBy === 'avaliação') return b.rating - a.rating;
    return 0;
  });

  const toggleFav = (id: string) => {
    setFavoriteIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const hasActiveFilters = selectedLine !== 'Todos' || selectedCategory !== 'Todos' || selectedCollection !== 'Todas';

  const externalActive = usingExternal && (
    externalFilters!.line !== 'Todos' ||
    externalFilters!.category !== 'Todos' ||
    externalFilters!.colors.length > 0 ||
    Object.values(externalFilters!.attrs ?? {}).some(a => a.length > 0) ||
    externalFilters!.priceRange[0] !== defaultFilters.priceRange[0] ||
    externalFilters!.priceRange[1] !== defaultFilters.priceRange[1]
  );
  const canClear = hasActiveFilters || externalActive || search !== '' || !!imageQuery || sortBy !== 'relevância';
  const clearAll = () => {
    if (usingExternal && onExternalFiltersChange) onExternalFiltersChange({ ...defaultFilters, priceTable: externalFilters!.priceTable });
    setInternalSearch('');
    setSelectedLine('Todos');
    setSelectedCategory('Todos');
    setSelectedCollection('Todas');
    setSortBy('relevância');
    setImageQuery(null);
    setUploadUrl(null);
  };

  return (
    <div className="p-6 space-y-5 max-w-[1400px] mx-auto w-full">


      {/* Header + Controls */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Buscar produto, referência, linha..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-14 py-2.5 rounded-lg border border-border bg-card text-foreground placeholder-muted-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            style={{ fontSize: '0.85rem' }}
          />
          {search && (
            <button onClick={() => setSearch('')} aria-label="Limpar busca" className="absolute right-14 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={e => { handleImageFile(e.target.files?.[0]); e.target.value = ''; }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            aria-label="Buscar por imagem"
            title="Buscar por imagem"
            disabled={imageSearching}
            className="absolute right-0 top-0 h-full px-3.5 border-l border-border text-primary hover:bg-primary/5 rounded-r-lg flex items-center disabled:opacity-60"
          >
            {imageSearching ? <Loader2 className="w-4.5 h-4.5 animate-spin" /> : <ScanSearch className="w-[18px] h-[18px]" />}
          </button>
        </div>

        {canClear && (
          <button
            onClick={clearAll}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:border-primary/40 transition-colors"
            style={{ fontSize: '0.83rem', fontWeight: 500 }}
          >
            <X className="w-3.5 h-3.5" />
            Limpar filtros
          </button>
        )}

        {!usingExternal && (
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-3.5 py-2.5 rounded-lg border transition-colors ${showFilters || hasActiveFilters ? 'border-primary/50 bg-primary/10 text-primary' : 'border-border bg-card text-muted-foreground hover:text-foreground'}`}
            style={{ fontSize: '0.83rem', fontWeight: 500 }}
          >
            <Filter className="w-4 h-4" />
            Filtros
            {hasActiveFilters && (
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
            )}
          </button>
        )}

        <PriceToggle className="w-10 h-10" />

        <select
          value={sortBy}
          onChange={e => setSortBy(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-border bg-card text-foreground outline-none focus:border-primary"
          style={{ fontSize: '0.83rem' }}
        >
          {['relevância', 'mais vendidos', 'avaliação', 'preço ↑', 'preço ↓'].map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <div className="flex items-center border border-border rounded-lg overflow-hidden">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2.5 transition-colors ${viewMode === 'grid' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:text-foreground'}`}
          >
            <Grid3X3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2.5 transition-colors ${viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'bg-card text-muted-foreground hover:text-foreground'}`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter Panel */}
      {!usingExternal && showFilters && (
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <p className="text-muted-foreground mb-2" style={{ fontSize: '0.75rem', fontWeight: 500 }}>Linha</p>
              <div className="flex flex-wrap gap-1.5">
                {lines.map(line => (
                  <button
                    key={line}
                    onClick={() => setSelectedLine(line)}
                    className={`px-3 py-1 rounded-full transition-colors ${selectedLine === line ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}
                    style={{ fontSize: '0.75rem', fontWeight: 500 }}
                  >
                    {line}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-muted-foreground mb-2" style={{ fontSize: '0.75rem', fontWeight: 500 }}>Categoria</p>
              <div className="flex flex-wrap gap-1.5">
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1 rounded-full transition-colors ${selectedCategory === cat ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}
                    style={{ fontSize: '0.75rem', fontWeight: 500 }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="text-muted-foreground mb-2" style={{ fontSize: '0.75rem', fontWeight: 500 }}>Coleção</p>
              <div className="flex flex-wrap gap-1.5">
                {collections.map(col => (
                  <button
                    key={col}
                    onClick={() => setSelectedCollection(col)}
                    className={`px-3 py-1 rounded-full transition-colors ${selectedCollection === col ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'}`}
                    style={{ fontSize: '0.75rem', fontWeight: 500 }}
                  >
                    {col}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {hasActiveFilters && (
            <button
              onClick={() => { setSelectedLine('Todos'); setSelectedCategory('Todos'); setSelectedCollection('Todas'); }}
              className="mt-3 text-primary hover:text-primary/80 flex items-center gap-1"
              style={{ fontSize: '0.75rem' }}
            >
              <X className="w-3 h-3" /> Limpar filtros
            </button>
          )}
        </div>
      )}

      {/* Results header */}
      <div className="flex items-center justify-between">
        <div />
        {hasActiveFilters && (
          <div className="flex items-center gap-1.5">
            {selectedLine !== 'Todos' && (
              <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary flex items-center gap-1" style={{ fontSize: '0.72rem' }}>
                {selectedLine} <X className="w-2.5 h-2.5 cursor-pointer" onClick={() => setSelectedLine('Todos')} />
              </span>
            )}
            {selectedCategory !== 'Todos' && (
              <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary flex items-center gap-1" style={{ fontSize: '0.72rem' }}>
                {selectedCategory} <X className="w-2.5 h-2.5 cursor-pointer" onClick={() => setSelectedCategory('Todos')} />
              </span>
            )}
          </div>
        )}
      </div>

      {/* Products Grid/List */}
      {imageQuery && (
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg border border-primary/30 bg-primary/5">
          <img src={imageQuery.url} alt="Imagem da busca" className="w-10 h-10 object-contain rounded bg-white border border-border" />
          <div className="flex-1 min-w-0">
            <p className="text-foreground" style={{ fontSize: '0.82rem', fontWeight: 600 }}>Busca por imagem · produtos semelhantes</p>
            <p className="text-muted-foreground truncate" style={{ fontSize: '0.72rem' }}>
              {imageQuery.brands.length === new Set(scopedProducts.map(p => p.line)).size ? 'Todas as marcas' : imageQuery.brands.join(', ')} · ordenado por similaridade
            </p>
          </div>
          <button onClick={clearImageSearch} className="px-3 py-1.5 rounded-md text-primary hover:bg-primary/10" style={{ fontSize: '0.75rem', fontWeight: 600 }}>
            LIMPAR
          </button>
        </div>
      )}

      {sorted.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Package2 className="w-12 h-12 text-muted-foreground/30 mb-4" />
          <p className="text-foreground" style={{ fontWeight: 600 }}>Nenhum produto encontrado</p>
          <p className="text-muted-foreground mt-1" style={{ fontSize: '0.85rem' }}>Tente ajustar os filtros ou a busca</p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-3 gap-4 items-start">
          {sorted.map(product => (
            <ProductCard
              key={product.id}
              product={{ ...product, isFavorite: favoriteIds.has(product.id) }}
              viewMode="grid"
              onOrder={() => onNavigate('order-grade')}
              onQuickBuy={() => setGradeOpenId(gradeOpenId === product.id ? null : product.id)}
              onOpenDetail={() => setDetailProduct(product)}
              onToggleFav={() => toggleFav(product.id)}
              gradeOpen={gradeOpenId === product.id}
              onAddGrade={(qtys) => addGrade(product, qtys)}
              onCloseGrade={() => setGradeOpenId(null)}
            />

          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {sorted.map(product => (
            <ProductCard
              key={product.id}
              product={{ ...product, isFavorite: favoriteIds.has(product.id) }}
              viewMode="list"
              onOrder={() => onNavigate('order-grade')}
              onQuickBuy={() => setGradeOpenId(gradeOpenId === product.id ? null : product.id)}
              onOpenDetail={() => setDetailProduct(product)}
              onToggleFav={() => toggleFav(product.id)}
              gradeOpen={gradeOpenId === product.id}
              onAddGrade={(qtys) => addGrade(product, qtys)}
              onCloseGrade={() => setGradeOpenId(null)}
            />

          ))}
        </div>
      )}

      <ImageSearchDialog
        open={imageDialogOpen}
        imageUrl={uploadUrl}
        brands={Array.from(new Set(scopedProducts.map(p => p.line)))}
        onCancel={() => { setImageDialogOpen(false); if (!imageQuery) setUploadUrl(null); }}
        onSearch={runImageSearch}
      />

      {detailProduct && (
        <ProductDetailModal
          product={detailProduct}
          scoped={scopedProducts}
          favoriteIds={favoriteIds}
          onClose={() => setDetailProduct(null)}
          onAddGrade={(p, qtys) => { addGrade(p, qtys); setDetailProduct(null); }}
          onToggleFav={(p) => toggleFav(p.id)}
        />
      )}



      {confirmAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setConfirmAdd(null)}>
          <div className="bg-card border border-border rounded-2xl w-full max-w-sm shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="px-5 py-4 border-b border-border">
              <p className="text-foreground" style={{ fontWeight: 700, fontSize: '0.95rem' }}>Adicionar ao carrinho</p>
              <p className="text-muted-foreground mt-1" style={{ fontSize: '0.78rem' }}>
                {Object.values(confirmAdd.qtys).reduce((a, b) => a + b, 0)} pares de <span className="text-foreground font-medium">{confirmAdd.product.name}</span>
              </p>
            </div>
            <div className="px-5 py-4 space-y-2 max-h-[40vh] overflow-y-auto">
              {(clientCarts ?? []).map(c => (
                <button
                  key={c.id}
                  onClick={() => setConfirmAdd(prev => prev ? { ...prev, selectedCartId: c.id } : prev)}
                  className={`w-full text-left p-3 rounded-lg border transition-colors flex items-center gap-3 ${confirmAdd.selectedCartId === c.id ? 'border-primary bg-primary/5' : 'border-border hover:bg-secondary/50'}`}
                >
                  <div className="w-8 h-8 rounded-md bg-primary/15 flex items-center justify-center flex-shrink-0">
                    <ShoppingCart className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-foreground truncate" style={{ fontSize: '0.85rem', fontWeight: 600 }}>{c.cartName}</p>
                    <p className="text-muted-foreground flex items-center gap-1" style={{ fontSize: '0.7rem' }}>
                      <Store className="w-2.5 h-2.5" /> {c.clientName}
                    </p>
                    <CartCreatorTag createdBy={c.createdBy} />
                  </div>
                  {confirmAdd.selectedCartId === c.id && (
                    <span className="text-primary" style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Atual</span>
                  )}
                </button>
              ))}
              {(clientCarts ?? []).length === 0 && (
                <p className="text-muted-foreground text-center py-3" style={{ fontSize: '0.8rem' }}>Nenhum carrinho disponível.</p>
              )}
            </div>
            <div className="px-5 py-4 border-t border-border flex gap-2">
              <button
                onClick={() => {
                  setConfirmAdd(null);
                  setPendingAdd({ product: confirmAdd.product, qtys: confirmAdd.qtys });
                  setCreatingMode(true);
                  setCreatingNewName('');
                }}
                className="flex-1 px-3 py-2 rounded-lg border border-dashed border-primary/40 text-primary hover:bg-primary/5 transition-colors flex items-center justify-center gap-1.5"
                style={{ fontSize: '0.82rem', fontWeight: 500 }}
              >
                <Plus className="w-3.5 h-3.5" /> Criar novo carrinho
              </button>
              <button
                onClick={() => {
                  const chosen = clientCarts?.find(c => c.id === confirmAdd.selectedCartId);
                  if (chosen) {
                    onPickCart?.(chosen);
                    commitAdd(confirmAdd.product, confirmAdd.qtys, chosen.cartName);
                  }
                  setConfirmAdd(null);
                }}
                className="flex-1 px-3 py-2 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                style={{ fontSize: '0.82rem', fontWeight: 600 }}
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60" onClick={() => setPendingAdd(null)}>
          <div className="bg-card border border-border rounded-2xl w-full max-w-md shadow-2xl" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-5 py-3 border-b border-border">
              <div className="min-w-0">
                <p className="text-foreground" style={{ fontWeight: 700, fontSize: '0.95rem' }}>Adicionar a qual carrinho?</p>
                <p className="text-muted-foreground truncate" style={{ fontSize: '0.75rem' }}>
                  {Object.values(pendingAdd.qtys).reduce((a, b) => a + b, 0)} pares · {pendingAdd.product.name}
                </p>
              </div>
              <button onClick={() => setPendingAdd(null)} className="text-muted-foreground hover:text-foreground p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 space-y-2 max-h-[50vh] overflow-y-auto">
              {(clientCarts ?? []).map(c => (
                <button
                  key={c.id}
                  onClick={() => {
                    onPickCart?.(c);
                    commitAdd(pendingAdd.product, pendingAdd.qtys, c.cartName);
                    setPendingAdd(null);
                  }}
                  className={`w-full text-left p-3 rounded-lg border transition-colors flex items-center gap-3 ${activeCartId === c.id ? 'border-primary bg-primary/5' : 'border-border hover:bg-secondary/50'}`}
                >
                  <div className="w-8 h-8 rounded-md bg-primary/15 flex items-center justify-center flex-shrink-0">
                    <ShoppingCart className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-foreground truncate" style={{ fontSize: '0.85rem', fontWeight: 600 }}>{c.cartName}</p>
                    <p className="text-muted-foreground flex items-center gap-1" style={{ fontSize: '0.7rem' }}>
                      <Store className="w-2.5 h-2.5" /> {c.clientName}
                    </p>
                    <CartCreatorTag createdBy={c.createdBy} />
                  </div>
                  {activeCartId === c.id && (
                    <span className="text-primary" style={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Atual</span>
                  )}
                </button>
              ))}
              {(clientCarts ?? []).length === 0 && !creatingMode && (
                <p className="text-muted-foreground text-center py-3" style={{ fontSize: '0.8rem' }}>
                  Nenhum carrinho ainda para este cliente.
                </p>
              )}
              {creatingMode ? (
                <div className="p-3 rounded-lg border border-primary/40 bg-primary/5 space-y-2">
                  <label className="block text-muted-foreground" style={{ fontSize: '0.72rem' }}>Nome do novo carrinho</label>
                  <input
                    autoFocus
                    value={creatingNewName}
                    onChange={e => setCreatingNewName(e.target.value)}
                    placeholder="Ex.: Reposição Inverno 26"
                    className="w-full px-2.5 py-2 rounded-md border border-border bg-surface text-foreground placeholder-muted-foreground outline-none focus:border-primary"
                    style={{ fontSize: '0.82rem' }}
                  />
                  <div className="flex justify-end gap-2">
                    <button onClick={() => { setCreatingMode(false); setCreatingNewName(''); }} className="px-3 py-1.5 rounded-md border border-border text-muted-foreground hover:text-foreground" style={{ fontSize: '0.78rem' }}>Cancelar</button>
                    <button
                      onClick={() => {
                        const ctx = onCreateCart?.(creatingNewName || 'Novo carrinho');
                        if (ctx) {
                          commitAdd(pendingAdd.product, pendingAdd.qtys, ctx.cartName);
                          setPendingAdd(null);
                        }
                      }}
                      className="px-3 py-1.5 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
                      style={{ fontSize: '0.78rem', fontWeight: 600 }}
                    >
                      Criar e adicionar
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setCreatingMode(true)}
                  className="w-full p-3 rounded-lg border border-dashed border-primary/40 text-primary hover:bg-primary/5 transition-colors flex items-center justify-center gap-2"
                  style={{ fontSize: '0.82rem', fontWeight: 600 }}
                >
                  <Plus className="w-3.5 h-3.5" /> Criar novo carrinho
                </button>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
