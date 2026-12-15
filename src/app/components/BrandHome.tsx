import { useMemo, useState } from "react";
import { LayoutGrid, LogOut, Menu, ShoppingBag, ShoppingBasket, X } from "lucide-react";
import brandLogo from "../../assets/brand-logo.png";
import { ALL_BRANDS, allowedBrands, getBrand, type ProfileId } from "../data/brands";
import { formatCurrency, products, type Product } from "../data/mockData";
import type { View } from "./Sidebar";
import { DragScroll } from "./DragScroll";

interface BrandHomeProps {
  profile: ProfileId;
  brandId: string;
  cartCount: number;
  onSelectBrand: (brandId: string) => void;
  onEnter: (view: View, opts?: { category?: string; search?: string }) => void;
  onLogout: () => void;
}

const menuByProfile: Record<ProfileId, { label: string; view: View }[]> = {
  admin: [
    { label: "Indicadores", view: "dashboard" },
    { label: "Clientes", view: "clients" },
    { label: "Marketing IA", view: "marketing" },
    { label: "Administração", view: "admin" },
  ],
  rep: [
    { label: "Carteira de Clientes", view: "clients" },
    { label: "Catálogo", view: "catalog" },
    { label: "Meus Indicadores", view: "dashboard" },
    { label: "Marketing IA", view: "marketing" },
  ],
  lojista: [
    { label: "Catálogo", view: "catalog" },
    { label: "Indicadores", view: "dashboard" },
    { label: "Marketing IA", view: "marketing" },
  ],
};

const sectionTitle = "px-5 md:px-8 pt-8 pb-3 text-muted-foreground uppercase";
const sectionTitleStyle = { fontSize: "0.8rem", letterSpacing: "0.08em", fontWeight: 500 } as const;

export function BrandHome({ profile, brandId, cartCount, onSelectBrand, onEnter, onLogout }: BrandHomeProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const list = allowedBrands(profile);
  const brand = getBrand(brandId) ?? list[0];

  const brandProducts = useMemo(() => products.filter((p) => p.line === brand.line), [brand.line]);
  const categories = useMemo(() => {
    const seen = new Map<string, Product>();
    brandProducts.forEach((p) => seen.has(p.category) || seen.set(p.category, p));
    if (brand.styles) {
      return brand.styles.flatMap((s) => {
        return [{ label: s.label, category: s.category, sample: seen.get(s.category) }];
      });
    }
    return [...seen.entries()].map(([category, sample]) => ({ label: category, category, sample }));
  }, [brandProducts, brand]);
  const bestSellers = useMemo(
    () => [...brandProducts].sort((a, b) => b.soldUnits - a.soldUnits).slice(0, 10),
    [brandProducts],
  );
  const launches = useMemo(
    () => [...brandProducts].reverse().slice(0, 6),
    [brandProducts],
  );

  const hero = brand.banners[0];

  return (
    <div className="min-h-screen bg-background overflow-y-auto">
      {/* Hero + cabeçalho com as marcas */}
      <div className="relative">
        {hero ? (
          <button onClick={() => onEnter("catalog")} className="block w-full" aria-label={`Entrar no catálogo ${brand.name}`}>
            <img
              src={hero.src}
              alt={hero.alt}
              className="w-full aspect-square md:aspect-[16/7] object-cover"
              style={{ objectPosition: hero.heroPosition ?? hero.position ?? "center" }}
            />
          </button>
        ) : (
          <button
            onClick={() => onEnter("catalog")}
            aria-label={`Entrar no catálogo ${brand.name}`}
            className="w-full text-left aspect-square md:aspect-[16/7] flex items-end md:items-center justify-between gap-6 px-6 md:px-14 pb-8 md:pb-0 pt-24"
            style={{ background: `linear-gradient(135deg, ${brand.primary}, color-mix(in oklch, ${brand.primary} 60%, black))` }}
          >
            <div className="text-white min-w-0">
              <div className="bg-white rounded-xl px-5 py-3 h-14 inline-flex items-center mb-4">
                {brand.logo && <img src={brand.logo} alt={brand.name} className="max-h-8 w-auto object-contain" />}
              </div>
              <p style={{ fontSize: "1.6rem", fontWeight: 700, letterSpacing: "-0.02em" }}>{brand.name}</p>
              <p className="opacity-90" style={{ fontSize: "0.95rem" }}>{brand.tagline}</p>
            </div>
            {brandProducts[0] && (
              <img src={brandProducts[0].image} alt="" className="hidden sm:block h-full max-h-64 w-auto object-contain drop-shadow-2xl" />
            )}
          </button>
        )}

        <div
          className="absolute top-0 inset-x-0 z-10 h-14 px-3 md:px-5 flex items-center gap-2"
          style={{ background: "color-mix(in oklch, var(--primary) 82%, transparent)", backdropFilter: "blur(6px)" }}
        >
          <button onClick={() => setMenuOpen(true)} className="p-2 rounded-lg text-white hover:bg-white/15" aria-label="Menu">
            <Menu className="w-5 h-5" />
          </button>

          <nav className="flex-1 min-w-0 flex items-center justify-start md:justify-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {list.map((b) => {
              const active = b.id === brand.id;
              return (
                <button
                  key={b.id}
                  onClick={() => onSelectBrand(b.id)}
                  className={`shrink-0 px-4 py-1.5 border transition-colors uppercase ${active ? "border-white text-white" : "border-transparent text-white/80 hover:text-white"}`}
                  style={{ fontSize: "0.72rem", letterSpacing: "0.06em", fontWeight: 500 }}
                >
                  {b.name}
                </button>
              );
            })}
            {list.length > 1 && (
              <button
                onClick={() => onSelectBrand(ALL_BRANDS)}
                className="shrink-0 px-4 py-1.5 border border-transparent text-white/80 hover:text-white uppercase inline-flex items-center gap-1.5"
                style={{ fontSize: "0.72rem", letterSpacing: "0.06em", fontWeight: 500 }}
                title="Ver todas as marcas juntas"
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Todas
              </button>
            )}
          </nav>

          <button onClick={() => onEnter("carts")} className="relative p-2 rounded-lg text-white hover:bg-white/15" aria-label="Carrinhos">
            <ShoppingBasket className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute top-0.5 right-0 w-4 h-4 rounded-full bg-white text-primary flex items-center justify-center" style={{ fontSize: "0.6rem", fontWeight: 700 }}>
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Categorias */}
      <DragScroll className="flex gap-5 md:gap-8 px-5 md:px-8 pt-6 pb-3">
        {categories.map(({ label, category, sample }) => (
          <button key={category} onClick={() => onEnter("catalog", { category })} className="shrink-0 snap-start w-24 flex flex-col items-center gap-2 group">
            <span className="w-24 h-24 rounded-full bg-white overflow-hidden flex items-center justify-center border-[3px] border-primary group-hover:scale-105 transition-transform">
              {sample ? (
                <img src={sample.image} alt={label} className="w-full h-full object-contain p-2" />
              ) : (
                <ShoppingBag className="w-8 h-8 text-primary" />
              )}
            </span>
            <span className="text-muted-foreground uppercase text-center" style={{ fontSize: "0.72rem", letterSpacing: "0.06em" }}>
              {label}
            </span>
          </button>
        ))}
      </DragScroll>

      {/* Lançamentos */}
      <p className={sectionTitle} style={sectionTitleStyle}>Lançamentos</p>
      <DragScroll className="flex gap-3 px-5 md:px-8 pb-3">
        {brand.banners.map((b, i) => (
          <button key={i} onClick={() => onEnter("catalog")} className="shrink-0 snap-start w-[85%] md:w-[46%] aspect-[3/1] overflow-hidden rounded-sm">
            <img src={b.src} alt={b.alt} className="w-full h-full object-cover" style={{ objectPosition: b.position ?? "center" }} />
          </button>
        ))}
        {launches.map((p) => (
          <button
            key={p.id}
            onClick={() => onEnter("catalog", { search: p.name })}
            className="shrink-0 snap-start w-[85%] md:w-[46%] aspect-[3/1] overflow-hidden rounded-sm flex items-center justify-between px-6 text-white"
            style={{ background: `linear-gradient(110deg, ${brand.primary}, color-mix(in oklch, ${brand.primary} 70%, white))` }}
          >
            <div className="text-left min-w-0">
              <p className="opacity-80 uppercase" style={{ fontSize: "0.65rem", letterSpacing: "0.1em" }}>Coleção 2026</p>
              <p className="truncate" style={{ fontSize: "1.05rem", fontWeight: 600 }}>{p.name}</p>
              <p className="opacity-90" style={{ fontSize: "0.8rem" }}>{formatCurrency(p.price)}</p>
            </div>
            <img src={p.image} alt="" className="h-full w-auto max-w-[45%] object-contain py-3" />
          </button>
        ))}
      </DragScroll>

      {/* Mais vendidos */}
      <p className={sectionTitle} style={sectionTitleStyle}>Mais vendidos</p>
      <DragScroll className="flex gap-3 px-5 md:px-8 pb-12">
        {bestSellers.map((p, i) => (
          <button
            key={p.id}
            onClick={() => onEnter("catalog", { search: p.name })}
            className="shrink-0 snap-start w-[22.5%] text-left border border-border bg-white overflow-hidden hover:shadow-lg transition-shadow"
          >
            <div className="bg-primary text-primary-foreground px-3 pt-3 pb-1 text-right">
              <p className="line-clamp-3" style={{ fontSize: "0.85rem", lineHeight: 1.3 }}>{p.name}</p>
              <p className="opacity-70" style={{ fontSize: "0.65rem" }}>{p.reference}</p>
              <p
                className="leading-none mt-3"
                style={{ fontSize: "3.6rem", fontWeight: 700, color: "color-mix(in oklch, var(--primary) 55%, white)" }}
              >
                {String(i + 1).padStart(2, "0")}
              </p>
            </div>
            <div className="aspect-[4/3] flex items-center justify-center bg-white p-3">
              <img src={p.image} alt={p.name} className="max-h-full w-auto object-contain" />
            </div>
          </button>
        ))}
      </DragScroll>

      {/* Menu lateral (hambúrguer) */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="w-72 max-w-[85%] bg-card h-full shadow-2xl flex flex-col">
            <div className="h-14 px-4 flex items-center justify-between border-b border-border">
              <img src={brandLogo} alt="Beira Rio" className="h-7 w-auto object-contain" />
              <button onClick={() => setMenuOpen(false)} className="p-2 rounded-lg hover:bg-secondary/60" aria-label="Fechar menu">
                <X className="w-4 h-4" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {menuByProfile[profile].map((item) => (
                <button
                  key={item.label}
                  onClick={() => onEnter(item.view)}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-foreground hover:bg-secondary/60"
                  style={{ fontSize: "0.9rem", fontWeight: 500 }}
                >
                  {item.label}
                </button>
              ))}
            </nav>
            <button
              onClick={onLogout}
              className="m-3 flex items-center gap-2 px-3 py-2.5 rounded-lg text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
              style={{ fontSize: "0.85rem" }}
            >
              <LogOut className="w-4 h-4" /> Sair
            </button>
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setMenuOpen(false)} />
        </div>
      )}
    </div>
  );
}
