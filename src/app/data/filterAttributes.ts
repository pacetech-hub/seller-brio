import type { Product } from "./mockData";

/**
 * Atributos de filtro do catálogo. Os dados dos produtos ainda não trazem todos
 * estes campos, então os valores são derivados de forma determinística
 * (categoria/linha + hash do id) — simulados para a demonstração.
 */
export type AttrKey =
  | "grade" | "sugestao" | "tipo" | "segmento" | "faturamento" | "lancamento"
  | "caracteristicas" | "categoria" | "detalhes" | "destaques" | "diferenciais"
  | "modelos" | "cabedais" | "altura" | "bico" | "construcao";

export const attrOptions: Record<AttrKey, string[]> = {
  grade: ["Grade fechada", "Grade aberta", "Grade mista"],
  sugestao: ["Essencial da loja", "Complementar", "Vitrine"],
  tipo: ["Calçado", "Bolsa"],
  segmento: ["Feminino", "Masculino", "Infantil", "Esportivo"],
  faturamento: ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho"],
  lancamento: ["Lançamento do mês", "Coleção 2026", "Coleção 2025", "Linha contínua"],
  caracteristicas: ["Palmilha macia", "Sola leve", "Antiderrapante", "Respirável", "Flexível"],
  categoria: ["Casual", "Festa", "Trabalho", "Dia a dia", "Esporte"],
  detalhes: ["Fivela", "Laço", "Strass", "Zíper", "Elástico", "Tira ajustável"],
  destaques: ["Mais vendido", "Novidade", "Promoção", "Preferido dos lojistas"],
  diferenciais: ["Conforto", "Vegano", "Antibacteriano", "Reciclável"],
  modelos: ["Rasteira", "Slip on", "Anabela", "Plataforma", "Scarpin", "Sneaker", "Bota cano curto", "Bota cano longo", "Bolsa tiracolo", "Bolsa de ombro"],
  cabedais: ["Sintético", "Couro", "Tecido", "Verniz", "Napa", "Camurça"],
  altura: ["Rasteiro", "Baixo", "Médio", "Alto"],
  bico: ["Redondo", "Quadrado", "Fino", "Aberto"],
  construcao: ["Injetado", "Colado", "Vulcanizado", "Costurado"],
};

function hash(s: string, salt = 0) {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return Math.abs(h);
}
const pick = <T,>(list: T[], p: Product, salt: number): T => list[hash(p.id, salt) % list.length];
const pickMany = (list: string[], p: Product, salt: number, max = 2) => {
  const n = 1 + (hash(p.id, salt + 100) % max);
  return Array.from(new Set(Array.from({ length: n }, (_, i) => list[hash(p.id, salt + i * 7) % list.length])));
};

export function getAttr(p: Product, key: AttrKey): string[] {
  const cat = p.category;
  const bag = cat === "Bolsas";
  switch (key) {
    case "grade": return [pick(attrOptions.grade, p, 1)];
    case "sugestao": return [pick(attrOptions.sugestao, p, 2)];
    case "tipo": return [bag ? "Bolsa" : "Calçado"];
    case "segmento":
      if (p.line === "Molekinha" || p.line === "Molekinho") return ["Infantil"];
      if (p.line === "BR Sport" || p.line === "Activitta") return ["Esportivo", hash(p.id, 3) % 2 ? "Feminino" : "Masculino"];
      if (p.line === "Beira Rio" && hash(p.id, 3) % 5 === 0) return ["Masculino"];
      return ["Feminino"];
    case "faturamento": return [pick(attrOptions.faturamento, p, 4)];
    case "lancamento": {
      const base = p.collection === "Coleção 2025" ? "Coleção 2025" : "Coleção 2026";
      return hash(p.id, 5) % 4 === 0 ? ["Lançamento do mês", base] : [base];
    }
    case "caracteristicas": return pickMany(attrOptions.caracteristicas, p, 6, 3);
    case "categoria": return [cat === "Tênis" ? "Esporte" : pick(attrOptions.categoria.slice(0, 4), p, 7)];
    case "detalhes": return bag ? ["Zíper"] : pickMany(attrOptions.detalhes, p, 8, 2);
    case "destaques": return hash(p.id, 9) % 3 === 0 ? [pick(attrOptions.destaques, p, 10)] : [];
    case "diferenciais": return pickMany(attrOptions.diferenciais, p, 11, 2);
    case "modelos":
      if (bag) return [pick(["Bolsa tiracolo", "Bolsa de ombro"], p, 12)];
      if (cat === "Sapatilha") return ["Slip on"];
      if (cat === "Tênis") return ["Sneaker"];
      if (cat === "Botas") return [pick(["Bota cano curto", "Bota cano longo"], p, 12)];
      if (cat === "Tamanco") return [pick(["Plataforma", "Anabela"], p, 12)];
      if (cat === "Sapato") return [pick(["Scarpin", "Slip on", "Plataforma"], p, 12)];
      if (cat === "Sandália") return [pick(["Rasteira", "Anabela", "Plataforma"], p, 12)];
      return [pick(["Slip on", "Rasteira"], p, 12)];
    case "cabedais":
      if (cat === "Tênis") return [pick(["Tecido", "Sintético"], p, 13)];
      if (cat === "Botas") return [pick(["Couro", "Sintético", "Camurça"], p, 13)];
      return [pick(attrOptions.cabedais, p, 13)];
    case "altura":
      if (bag) return [];
      if (cat === "Tênis" || cat === "Sapatilha" || cat === "Mocassim" || cat === "Clog") return ["Rasteiro"];
      if (cat === "Botas") return [pick(["Baixo", "Médio", "Alto"], p, 14)];
      if (cat === "Tamanco") return [pick(["Médio", "Alto"], p, 14)];
      return [pick(attrOptions.altura, p, 14)];
    case "bico":
      if (bag) return [];
      if (cat === "Sandália" || cat === "Tamanco") return ["Aberto"];
      if (cat === "Tênis" || cat === "Clog") return ["Redondo"];
      return [pick(["Redondo", "Quadrado", "Fino"], p, 15)];
    case "construcao":
      if (bag) return [];
      if (cat === "Tênis") return [pick(["Vulcanizado", "Colado"], p, 16)];
      return [pick(attrOptions.construcao, p, 16)];
  }
}

export const emptyAttrs = (): Record<string, string[]> => ({});

export function matchAttrs(p: Product, attrs: Record<string, string[]>): boolean {
  return (Object.keys(attrs) as AttrKey[]).every(k => {
    const sel = attrs[k];
    if (!sel || sel.length === 0) return true;
    const v = getAttr(p, k);
    return sel.some(s => v.includes(s));
  });
}
