import { clients, type Client } from "./mockData";

export type Nota = {
  id: number;
  autor: string;
  area: string;
  quando: string;
  tipo: "Observação" | "Incidente";
  texto: string;
};

// Dados simulados. Cada cliente tem o seu próprio histórico de observações.
const pessoas: Record<string, string[]> = {
  Cobrança: ["Paulo Ribeiro", "Camila Duarte"],
  Logística: ["Juliana Prado", "Thiago Alves"],
  Regional: ["Rafael Moura", "Beatriz Lemos"],
  Comercial: ["Renata Freitas", "Diego Santana"],
  Crédito: ["Marina Costa", "André Vilela"],
  Marketing: ["Letícia Prates"],
};

type Modelo = { area: keyof typeof pessoas; tipo: Nota["tipo"]; texto: (c: Client) => string };

const modelos: Modelo[] = [
  { area: "Regional", tipo: "Observação", texto: (c) => `Loja de ${c.city} com bom giro na coleção atual. Vale apresentar a coleção nova na próxima visita.` },
  { area: "Logística", tipo: "Incidente", texto: () => "Duas caixas chegaram avariadas no último pedido. Reposição enviada e cliente avisado." },
  { area: "Cobrança", tipo: "Observação", texto: () => "Sem pendências. O cliente costuma pagar em dia e já antecipou títulos em outras ocasiões." },
  { area: "Comercial", tipo: "Observação", texto: () => "Cliente pediu condição especial para pedidos acima de 200 pares. Avaliar com a regional." },
  { area: "Crédito", tipo: "Observação", texto: () => "Limite revisado no último trimestre, sem alterações. Pode comprar até o saldo do limite sem aprovação." },
  { area: "Logística", tipo: "Incidente", texto: () => "Atraso de 3 dias na entrega por falta de transportadora na região. Cliente foi comunicado." },
  { area: "Marketing", tipo: "Observação", texto: (c) => `Loja de ${c.city} interessada em material de vitrine das campanhas Moleca e Vizzano.` },
  { area: "Comercial", tipo: "Observação", texto: () => "Reclamou de ruptura de numeração 34 e 35. Priorizar reposição de grade." },
];

const extrasPorStatus: Record<Client["status"], Modelo | null> = {
  ativo: null,
  inativo: { area: "Comercial", tipo: "Observação", texto: (c) => `Cliente sem comprar há meses. Plano de reativação com visita em ${c.city} e condição de retorno.` },
  "em aberto": { area: "Comercial", tipo: "Observação", texto: () => "Há um pedido em aberto aguardando confirmação de grade. Fazer contato para fechar." },
};

const dias = [3, 9, 17, 26, 38];

function gerar(c: Client, idx: number): Nota[] {
  const qtd = 2 + (idx % 3); // 2 a 4 registros
  const lista: Modelo[] = [];
  const extra = extrasPorStatus[c.status];
  if (extra) lista.push(extra);
  for (let k = 0; lista.length < qtd; k++) lista.push(modelos[(idx * 3 + k * 2) % modelos.length]);
  const base = new Date("2026-12-14T10:00:00").getTime();
  return lista.map((m, k) => {
    const nomes = pessoas[m.area];
    const d = new Date(base - dias[k] * 86400000);
    d.setHours(9 + ((idx + k * 3) % 8), (idx * 7 + k * 11) % 60);
    return {
      id: idx * 100 + k,
      autor: nomes[(idx + k) % nomes.length],
      area: m.area,
      quando: d.toISOString().slice(0, 19),
      tipo: m.tipo,
      texto: m.texto(c),
    };
  });
}

const padraoCalcadao: Nota[] = [
  { id: 1, autor: "Paulo Ribeiro", area: "Cobrança", quando: "2026-12-10T09:42:00", tipo: "Observação", texto: "Nada em aberto. O cliente paga em dia e antecipou dois títulos neste mês." },
  { id: 2, autor: "Juliana Prado", area: "Logística", quando: "2026-12-04T15:20:00", tipo: "Incidente", texto: "Pedido PED-2026-0388 chegou com 2 caixas avariadas. Reposição já enviada, cliente avisado." },
  { id: 3, autor: "Rafael Moura", area: "Regional", quando: "2026-11-28T11:05:00", tipo: "Observação", texto: "Loja com bom giro. Vale levar a coleção nova e conversar sobre ampliar o prazo." },
  { id: 4, autor: "Marcos Andrade", area: "Representante", quando: "2026-11-20T17:30:00", tipo: "Observação", texto: "Combinado de passar na loja esta semana para apresentar a coleção de verão." },
];

const store = new Map<string, Nota[]>();
clients.forEach((c, i) => store.set(c.id, c.id === "CLI-001" ? padraoCalcadao : gerar(c, i)));

export const getNotas = (clientId: string): Nota[] => store.get(clientId) ?? [];
export const addNota = (clientId: string, nota: Nota) => {
  store.set(clientId, [nota, ...getNotas(clientId)]);
};
