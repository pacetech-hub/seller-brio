import activittaLogo from "../../assets/beira-rio/marcas/activitta.png";
import beiraRioLogo from "../../assets/beira-rio/marcas/beira-rio.png";
import brSportLogo from "../../assets/beira-rio/marcas/br-sport.png";
import molecaLogo from "../../assets/beira-rio/marcas/moleca.png";
import molekinhaLogo from "../../assets/beira-rio/marcas/molekinha.png";
import molekinhoLogo from "../../assets/beira-rio/marcas/molekinho.png";
import bannerMoleca from "../../assets/beira-rio/banner-moleca.webp";
import bannerMolecaDeitada from "../../assets/beira-rio/banner-moleca-chapeu-deitada.webp";
import bannerVizzanoPraia from "../../assets/beira-rio/banner-vizzano-praia.webp";
import bannerMolecaChapeu from "../../assets/beira-rio/banner-moleca-chapeu.webp";
import bannerMolecaFranja from "../../assets/beira-rio/banner-moleca-franja.webp";
import bannerMolecaAna from "../../assets/beira-rio/banner-moleca-ana-castela.webp";
import bannerVizzanoCampanha from "../../assets/beira-rio/banner-vizzano-campanha.webp";
import bannerBeiraRio from "../../assets/beira-rio/banner-beira-rio-campanha.webp";
import bannerVizzanoBolsa from "../../assets/beira-rio/banner-vizzano-bolsa.webp";
import bannerVizzanoSandalia from "../../assets/beira-rio/banner-vizzano-sandalia.webp";
import { products } from "./mockData";

export type ProfileId = "admin" | "rep" | "lojista";

/** Id usado para "ver todas as marcas" (visão original, nas cores da Beira Rio). */
export const ALL_BRANDS = "all";

export interface Banner {
  src: string;
  alt: string;
  position?: string;
  /** Enquadramento no herói da home (formato mais quadrado em tablet). */
  heroPosition?: string;
}

export interface Brand {
  id: string;
  name: string;
  /** Valor de `product.line` que identifica os produtos da marca. */
  line: string;
  tagline: string;
  logo?: string;
  /** Cores do tema (oklch) aplicadas ao site quando a marca é selecionada. */
  primary: string;
  primaryForeground: string;
  banners: Banner[];
  /** Estilos exibidos nas bolinhas (rótulo + categoria dos produtos). Se ausente, usa as categorias dos produtos. */
  styles?: { label: string; category: string }[];
}

export const brands: Brand[] = [
  {
    id: "beira-rio", name: "Beira Rio", line: "Beira Rio", logo: beiraRioLogo,
    tagline: "Conforto e estilo para todos os momentos",
    styles: [
      { label: "Sandálias", category: "Sandália" },
      { label: "Sapatos", category: "Sapato" },
      { label: "Sapatilhas", category: "Sapatilha" },
      { label: "Tênis", category: "Tênis" },
      { label: "Tamancos", category: "Tamanco" },
      { label: "Botas", category: "Botas" },
      { label: "Mocassim", category: "Mocassim" },
      { label: "Sapato Casual", category: "Sapato Casual" },
      { label: "Clogs", category: "Clog" },
    ],
    primary: "#f28c1c", primaryForeground: "#ffffff",
    banners: [{ src: bannerBeiraRio, alt: "Beira Rio", position: "50% 30%", heroPosition: "50% 25%" }],
  },
  {
    id: "vizzano", name: "Vizzano", line: "Vizzano",
    tagline: "Elegância em cada detalhe",
    styles: [
      { label: "Sandálias", category: "Sandália" },
      { label: "Bolsas", category: "Bolsas" },
      { label: "Sapatos", category: "Sapato" },
      { label: "Tamancos", category: "Tamanco" },
      { label: "Botas", category: "Botas" },
      { label: "Sapato Casual", category: "Sapato Casual" },
    ],
    primary: "oklch(0.22 0.01 80)", primaryForeground: "oklch(1 0 0)",
    banners: [
      { src: bannerVizzanoPraia, alt: "Vizzano — campanha", position: "50% 50%" },
      { src: bannerVizzanoCampanha, alt: "Vizzano — campanha", position: "50% 20%", heroPosition: "50% 14%" },
      { src: bannerVizzanoBolsa, alt: "Vizzano", position: "50% 3%", heroPosition: "45% 10%" },
      { src: bannerVizzanoSandalia, alt: "Vizzano — sandália dourada", position: "50% 55%" },
    ],
  },
  {
    id: "moleca", name: "Moleca", line: "Moleca", logo: molecaLogo,
    tagline: "Atitude e cor para o dia a dia",
    styles: [
      { label: "Bolsas", category: "Bolsas" },
      { label: "Sapatos", category: "Sapato" },
      { label: "Sapatilhas", category: "Sapatilha" },
      { label: "Tênis", category: "Tênis" },
      { label: "Tamancos", category: "Tamanco" },
      { label: "Botas", category: "Botas" },
    ],
   primary: "#e72278", primaryForeground: "#f3eb4f",
    banners: [
      { src: bannerMolecaDeitada, alt: "Moleca — campanha", position: "50% 50%" },
      { src: bannerMoleca, alt: "Moleca & Ana Castela", position: "50% 22%", heroPosition: "50% 10%" },
      { src: bannerMolecaAna, alt: "Moleca — Ana Castela", position: "50% 20%" },
      { src: bannerMolecaChapeu, alt: "Moleca — coleção", position: "50% 30%" },
      { src: bannerMolecaFranja, alt: "Moleca — coleção festa", position: "50% 30%" },
    ],
  },
  {
    id: "molekinha", name: "Molekinha", line: "Molekinha", logo: molekinhaLogo,
    tagline: "Para as pequenas que amam brilhar",
    primary: "oklch(0.62 0.24 350)", primaryForeground: "oklch(1 0 0)", banners: [],
  },
  {
    id: "molekinho", name: "Molekinho", line: "Molekinho", logo: molekinhoLogo,
    tagline: "Aventura e conforto para os pequenos",
    primary: "oklch(0.6 0.15 240)", primaryForeground: "oklch(1 0 0)", banners: [],
  },
  {
    id: "br-sport", name: "BR Sport", line: "BR Sport", logo: brSportLogo,
    tagline: "Performance e conforto",
    primary: "oklch(0.36 0.1 260)", primaryForeground: "oklch(1 0 0)", banners: [],
  },
  {
    id: "activitta", name: "Activitta", line: "Activitta", logo: activittaLogo,
    tagline: "Leveza para o movimento",
    primary: "oklch(0.46 0.19 296)", primaryForeground: "oklch(1 0 0)", banners: [],
  },
];

/** Tema da visão "Todas" (cores da Beira Rio). */
export const defaultTheme = { primary: "oklch(0.45 0.15 25)", primaryForeground: "oklch(1 0 0)" };

/**
 * Marcas liberadas por perfil (dados de demonstração).
 * Indústria e lojista veem todas; o representante só as que vende.
 */
export const brandAccess: Record<ProfileId, string[]> = {
  admin: brands.map((b) => b.id),
  lojista: brands.map((b) => b.id),
  rep: ["moleca", "beira-rio", "vizzano"],
};

export const getBrand = (id: string | null | undefined) => brands.find((b) => b.id === id);

export const allowedBrands = (profile: ProfileId) =>
  brandAccess[profile].map((id) => getBrand(id)!).filter(Boolean);

export const productCount = (b: Brand) => products.filter((p) => p.line === b.line).length;

/** Aplica (ou restaura) as cores da marca no site inteiro. */
export function applyBrandTheme(brand?: Brand) {
  const t = brand ?? defaultTheme;
  const root = document.documentElement.style;
  for (const v of ["--primary", "--accent", "--ring", "--sidebar-primary"]) root.setProperty(v, t.primary);
  for (const v of ["--primary-foreground", "--accent-foreground", "--sidebar-primary-foreground"])
    root.setProperty(v, t.primaryForeground);
}
