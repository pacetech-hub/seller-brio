import { ArrowRight, LayoutGrid, LogOut } from "lucide-react";
import brandLogo from "../../assets/brand-logo.png";
import { ALL_BRANDS, allowedBrands, productCount, type Brand, type ProfileId } from "../data/brands";
import { products } from "../data/mockData";

const profileLabel: Record<ProfileId, string> = {
  admin: "Indústria",
  rep: "Representante",
  lojista: "Lojista",
};

interface BrandsPageProps {
  profile: ProfileId;
  onSelect: (brandId: string) => void;
  onLogout: () => void;
}

function BrandTile({ brand, onSelect }: { brand: Brand; onSelect: () => void }) {
  return (
    <button
      onClick={onSelect}
      className="group text-left rounded-2xl overflow-hidden border border-border bg-card hover:shadow-xl hover:-translate-y-0.5 transition-all focus:outline-none focus-visible:ring-2"
      style={{ ["--tile" as string]: brand.primary }}
    >
      <div
        className="h-28 flex items-center justify-center px-6"
        style={{ background: `linear-gradient(135deg, ${brand.primary}, color-mix(in oklch, ${brand.primary} 70%, black))` }}
      >
        <div className="bg-white rounded-xl px-5 py-3 flex items-center justify-center min-w-[150px] h-16 shadow-sm">
          {brand.logo ? (
            <img src={brand.logo} alt={brand.name} className="max-h-9 w-auto object-contain" />
          ) : (
            <span className="text-neutral-900 tracking-[0.25em]" style={{ fontSize: "1.1rem", fontWeight: 700 }}>
              {brand.name.toUpperCase()}
            </span>
          )}
        </div>
      </div>
      <div className="p-4">
        <p className="text-foreground" style={{ fontSize: "1rem", fontWeight: 700 }}>{brand.name}</p>
        <p className="text-muted-foreground mt-0.5" style={{ fontSize: "0.78rem" }}>{brand.tagline}</p>
        <div className="flex items-center justify-between mt-3">
          <span className="text-muted-foreground" style={{ fontSize: "0.72rem" }}>{productCount(brand)} produtos</span>
          <span className="flex items-center gap-1" style={{ fontSize: "0.78rem", fontWeight: 600, color: brand.primary }}>
            Entrar <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </button>
  );
}

export function BrandsPage({ profile, onSelect, onLogout }: BrandsPageProps) {
  const list = allowedBrands(profile);
  const total = products.filter((p) => list.some((b) => b.line === p.line)).length;

  return (
    <div className="min-h-screen bg-background overflow-y-auto">
      <header className="h-14 px-6 flex items-center justify-between border-b border-border bg-card">
        <img src={brandLogo} alt="Beira Rio" className="h-7 w-auto object-contain" />
        <div className="flex items-center gap-3 text-muted-foreground" style={{ fontSize: "0.78rem" }}>
          <span>{profileLabel[profile]}</span>
          <button onClick={onLogout} className="p-2 rounded-lg hover:bg-secondary/60 hover:text-foreground" title="Sair" aria-label="Sair">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        <div>
          <p className="text-muted-foreground" style={{ fontSize: "0.72rem", letterSpacing: "0.12em", textTransform: "uppercase", fontWeight: 500 }}>
            Bem-vindo
          </p>
          <h1 className="text-foreground mt-1" style={{ fontSize: "1.75rem", fontWeight: 700, letterSpacing: "-0.02em" }}>
            Escolha uma marca
          </h1>
          <p className="text-muted-foreground mt-1" style={{ fontSize: "0.9rem" }}>
            O catálogo, os pedidos e as campanhas passam a mostrar só a marca escolhida. Você pode trocar a qualquer momento.
          </p>
        </div>

        <button
          onClick={() => onSelect(ALL_BRANDS)}
          className="group w-full text-left rounded-2xl p-5 flex items-center gap-4 bg-primary text-primary-foreground hover:shadow-xl transition-all"
        >
          <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <LayoutGrid className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <p style={{ fontSize: "1.05rem", fontWeight: 700 }}>Todas as marcas</p>
            <p className="opacity-85" style={{ fontSize: "0.8rem" }}>
              {list.length} {list.length === 1 ? "marca liberada" : "marcas liberadas"} · {total} produtos juntos, nas cores da Beira Rio
            </p>
          </div>
          <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
        </button>

        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((b) => (
            <BrandTile key={b.id} brand={b} onSelect={() => onSelect(b.id)} />
          ))}
        </div>
      </main>
    </div>
  );
}
