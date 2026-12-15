import { useEffect, useState } from "react";
import { mockCarts } from "./CartsListPage";
import { Sparkles, Send, MessageSquareText } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";
import type { Client } from "../data/mockData";
import { getNotas, addNota, type Nota } from "../data/clientNotes";
import type { View } from "./Sidebar";

interface Props {
  onNavigate: (view: View) => void;
  selectedClient: Client | null;
  profile?: "admin" | "rep" | "lojista";
}

const brl = (n: number) => "R$ " + n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const mil = (n: number) => "R$ " + Math.round(n / 1000) + " mil";

// Dados simulados (demo)
const limite = 600000;
const saldo = 232000;
const duplicatas = 263000;

const pontualidade = [
  { faixa: "Antecipado", titulos: 12, valor: 80000, pct: 13 },
  { faixa: "Pontual", titulos: 64, valor: 410000, pct: 66 },
  { faixa: "1–5 dias", titulos: 18, valor: 95000, pct: 15 },
  { faixa: "6–21 dias", titulos: 5, valor: 30000, pct: 5 },
  { faixa: "22–30 dias", titulos: 1, valor: 5000, pct: 1 },
  { faixa: "+30 dias", titulos: 0, valor: 0, pct: 0 },
];

const historico = [
  { mes: "jun/26", faturado: 90000, liquidado: 84000, mercado: 72000 },
  { mes: "jul/26", faturado: 102000, liquidado: 88000, mercado: 78000 },
  { mes: "ago/26", faturado: 118000, liquidado: 95000, mercado: 86000 },
  { mes: "set/26", faturado: 96000, liquidado: 104000, mercado: 90000 },
  { mes: "out/26", faturado: 84000, liquidado: 99000, mercado: 83000 },
  { mes: "nov/26", faturado: 92000, liquidado: 87000, mercado: 80000 },
];

const parcelasSim = [2, 3, 4, 5, 6]; // índices (mar–jul) onde as parcelas do carrinho entram

const vencimentos = [
  { mes: "jan/27", aVencer: 60000, abertos: 0 },
  { mes: "fev/27", aVencer: 55000, abertos: 0 },
  { mes: "mar/27", aVencer: 48000, abertos: 20000 },
  { mes: "abr/27", aVencer: 40000, abertos: 25000 },
  { mes: "mai/27", aVencer: 30000, abertos: 25000 },
  { mes: "jun/27", aVencer: 20000, abertos: 20000 },
  { mes: "jul/27", aVencer: 10000, abertos: 15000 },
];

const fmtQuando = (iso: string) => {
  const d = new Date(iso);
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).replace(".", "") +
    " às " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
};

const autorLogado = {
  rep: { autor: "Marcos Andrade", area: "Representante" },
  admin: { autor: "Equipe Indústria", area: "Indústria" },
  lojista: { autor: "Lojista", area: "Cliente" },
};


function Card({ title, hint, span = 12, half, children }: { title: string; hint?: string; span?: number; half?: boolean; children: React.ReactNode }) {
  const colMap: Record<number, string> = { 4: "lg:col-span-4", 5: "lg:col-span-5", 6: "lg:col-span-6", 7: "lg:col-span-7", 12: "lg:col-span-12" };
  return (
    <div className={`bg-card border border-border rounded-xl p-5 min-w-0 ${half ? "col-span-6" : `col-span-12 ${colMap[span] || "lg:col-span-12"}`}`}>
      <h3 className="text-foreground" style={{ fontWeight: 600, fontSize: "0.9rem" }}>{title}</h3>
      {hint && <p className="text-muted-foreground mt-1" style={{ fontSize: "0.72rem" }}>{hint}</p>}
      <div className="mt-3">{children}</div>
    </div>
  );
}

function Tile({ lab, val, sub, tone }: { lab: string; val: string; sub?: string; tone?: "pos" | "warn" }) {
  const cls = tone === "pos" ? "text-emerald-600" : tone === "warn" ? "text-amber-500" : "text-foreground";
  return (
    <div className="bg-card border border-border rounded-xl px-3 py-2.5 min-w-0">
      <div className="text-muted-foreground truncate" style={{ fontSize: "0.68rem", fontWeight: 500 }}>{lab}</div>
      <div className={`${cls} truncate`} style={{ fontSize: "clamp(0.85rem, 2.1vw, 1.05rem)", fontWeight: 700, letterSpacing: "-0.02em" }}>{val}</div>
      {sub && <div className="text-muted-foreground truncate" style={{ fontSize: "0.62rem" }}>{sub}</div>}
    </div>
  );
}

function Row({ lab, val }: { lab: string; val: string }) {
  return (
    <div className="flex items-center justify-between py-2 border-b border-border/50 last:border-0" style={{ fontSize: "0.82rem" }}>
      <span className="text-muted-foreground">{lab}</span>
      <span className="text-foreground" style={{ fontWeight: 600 }}>{val}</span>
    </div>
  );
}

export function ClientAnalysisPage({ onNavigate, selectedClient, profile = "rep" }: Props) {
  const clientCarts = selectedClient ? mockCarts.filter(c => c.clientId === selectedClient.id) : [];
  const cartTotal = clientCarts.reduce((a, c) => a + c.total, 0);
  const cartPairs = clientCarts.reduce((a, c) => a + c.pairs, 0);
  const simData = vencimentos.map((v, i) => ({ ...v, carrinho: parcelasSim.includes(i) ? Math.round(cartTotal / parcelasSim.length) : 0 }));
  const [notas, setNotas] = useState<Nota[]>(() => (selectedClient ? getNotas(selectedClient.id) : []));
  useEffect(() => { setNotas(selectedClient ? getNotas(selectedClient.id) : []); }, [selectedClient?.id]);
  const [notasOpen, setNotasOpen] = useState(false);
  const [texto, setTexto] = useState("");
  const [tipo, setTipo] = useState<Nota["tipo"]>("Observação");

  if (!selectedClient) {
    return (
      <div className="p-8 text-center text-muted-foreground" style={{ fontSize: "0.9rem" }}>
        Selecione um cliente para analisar os dados.
        <div className="mt-3">
          <button onClick={() => onNavigate("clients")} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground" style={{ fontSize: "0.82rem", fontWeight: 600 }}>
            Ir para clientes
          </button>
        </div>
      </div>
    );
  }

  const usado = limite - saldo;
  const pctUsado = Math.round((usado / limite) * 100);
  const enviar = () => {
    if (!texto.trim()) return;
    const eu = autorLogado[profile];
    addNota(selectedClient.id, { id: Date.now(), ...eu, quando: new Date().toISOString(), tipo, texto: texto.trim() });
    setNotas(getNotas(selectedClient.id));
    setTexto("");
    setTipo("Observação");
  };

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-[1400px] mx-auto">
      {/* Cabeçalho do cliente */}
      <div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h2 className="text-foreground" style={{ fontSize: "1.25rem", fontWeight: 700 }}>{selectedClient.name}</h2>
          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600" style={{ fontSize: "0.68rem", fontWeight: 600 }}>Em dia</span>
          <button
            onClick={() => setNotasOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 hover:bg-primary/10 text-primary transition-colors px-3 py-1.5"
            style={{ fontSize: "0.78rem", fontWeight: 600 }}
            title={notas.length ? `${notas.length} registros · último de ${notas[0].autor} (${notas[0].area}) em ${fmtQuando(notas[0].quando)}` : "Nenhum registro ainda"}
          >
            <MessageSquareText className="w-4 h-4" />
            Observações e Considerações sobre o cliente
            <span className="px-1.5 rounded-full bg-primary text-primary-foreground" style={{ fontSize: "0.65rem" }}>{notas.length}</span>
          </button>
        </div>
        <p className="text-muted-foreground mt-1" style={{ fontSize: "0.75rem" }}>
          {selectedClient.city}/{selectedClient.state} · CNPJ {selectedClient.cnpj} · dados simulados
        </p>
      </div>

      {/* Sugestão da IA */}
      <div className="rounded-xl border border-primary/30 bg-primary/5 p-4">
        <p className="text-primary flex items-center gap-1.5" style={{ fontSize: "0.72rem", fontWeight: 700 }}>
          <Sparkles className="w-3.5 h-3.5" /> Sugestão da IA
        </p>
        <p className="text-foreground mt-1.5" style={{ fontSize: "0.88rem" }}>
          Cliente em dia, 94% do valor pago em até 5 dias e {brl(saldo)} de saldo no limite. Pode oferecer prazo maior.
        </p>
        <p className="text-muted-foreground mt-1" style={{ fontSize: "0.68rem" }}>dados simulados</p>
      </div>

      {/* Indicadores */}
      <div className="grid grid-cols-4 gap-2 md:gap-3">
        <Tile lab="Limite" val={brl(limite)} />
        <Tile lab="Saldo do limite" val={brl(saldo)} tone="pos" sub={`${100 - pctUsado}% disponível`} />
        <Tile lab="Duplicatas a vencer" val={brl(duplicatas)} />
        <Tile lab="Vencido" val={brl(0)} tone="pos" sub="Nenhum título em atraso" />
      </div>

      <div className="grid grid-cols-12 gap-4">
        <Card title="Compras" half>
          <Row lab="Primeira compra" val="out/18" />
          <Row lab="Última compra" val="nov/26" />
          <Row lab="Maior mês" val={`out/25 · ${brl(146000)}`} />
          <Row lab="Faturamento 6 meses" val={brl(582000)} />
          <Row lab="Faturamento 12 meses" val={brl(1103000)} />
        </Card>

        <Card title="Exposição" half>
          <Row lab="Duplicatas total" val={brl(263000)} />
          <Row lab="A vencer" val={brl(263000)} />
          <Row lab="Vencido" val={brl(0)} />
          <p className="text-foreground pt-3 pb-1" style={{ fontSize: "0.78rem", fontWeight: 600 }}>Negociações</p>
          <Row lab="DDN" val={brl(18000)} />
        </Card>

        <Card title="Limite" half>
          <Row lab="Limite" val={brl(limite)} />
          <Row lab="Saldo do limite" val={brl(saldo)} />
          <div className="mt-3">
            <div className="h-2 rounded-full bg-secondary overflow-hidden">
              <div className="h-full bg-primary" style={{ width: `${pctUsado}%` }} />
            </div>
            <p className="text-muted-foreground mt-1.5" style={{ fontSize: "0.7rem" }}>{pctUsado}% do limite utilizado</p>
          </div>
          <p className="text-muted-foreground mt-3" style={{ fontSize: "0.75rem", lineHeight: 1.5 }}>
            O limite nunca bloqueia o pedido. Até o saldo do limite, o pedido é liberado automaticamente. Acima dele, a área de crédito precisa aprovar.
          </p>
        </Card>

        <Card title="Próximos vencimentos" half>
          <div className="grid grid-cols-1">
            {vencimentos.map((v) => (
              <Row key={v.mes} lab={v.mes} val={brl(v.aVencer)} />
            ))}
          </div>
        </Card>
        <Card title="Pontualidade de pagamentos" span={12}>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600" style={{ fontSize: "0.68rem", fontWeight: 600 }}>Paga em dia</span>
            <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>94% do valor pago em até 5 dias</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full" style={{ fontSize: "0.78rem" }}>
              <thead>
                <tr className="text-muted-foreground border-b border-border">
                  <th className="text-left py-2" style={{ fontWeight: 600 }}>Pagamento</th>
                  <th className="text-right py-2" style={{ fontWeight: 600 }}>Títulos</th>
                  <th className="text-right py-2" style={{ fontWeight: 600 }}>Valor</th>
                  <th className="text-right py-2" style={{ fontWeight: 600 }}>% do valor</th>
                </tr>
              </thead>
              <tbody>
                {pontualidade.map((r) => (
                  <tr key={r.faixa} className="border-b border-border/50 last:border-0">
                    <td className="py-2 text-foreground">{r.faixa}</td>
                    <td className="py-2 text-right text-foreground">{r.titulos}</td>
                    <td className="py-2 text-right text-foreground">{brl(r.valor)}</td>
                    <td className="py-2 text-right text-foreground">{r.pct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Histórico últimos 6 meses" hint="Faturado, liquidado e média do mercado" span={7}>
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={historico} margin={{ left: -10, right: 4, top: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip formatter={(v: number) => brl(v)} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="faturado" name="Faturado" fill="var(--primary)" radius={[3, 3, 0, 0]} />
                <Bar dataKey="liquidado" name="Liquidado" fill="#8b929c" radius={[3, 3, 0, 0]} />
                <Bar dataKey="mercado" name="Média do mercado" fill="#d3d6db" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Detalhe mensal" span={5}>
          <div className="overflow-x-auto">
            <table className="w-full" style={{ fontSize: "0.75rem" }}>
              <thead>
                <tr className="text-muted-foreground border-b border-border">
                  <th className="text-left py-2" style={{ fontWeight: 600 }}>Mês</th>
                  <th className="text-right py-2" style={{ fontWeight: 600 }}>Faturado</th>
                  <th className="text-right py-2" style={{ fontWeight: 600 }}>Liquidado</th>
                </tr>
              </thead>
              <tbody>
                {historico.map((r) => (
                  <tr key={r.mes} className="border-b border-border/50 last:border-0">
                    <td className="py-2 text-foreground">{r.mes}</td>
                    <td className="py-2 text-right text-foreground">{r.faturado.toLocaleString("pt-BR")}</td>
                    <td className="py-2 text-right text-foreground">{r.liquidado.toLocaleString("pt-BR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>


        <Card
          title="Simulação do pedido"
          hint="Vencimentos dos próximos 7 meses. O pedido novo entra em 5 parcelas iguais (90, 120, 150, 180 e 210 dias)."
          span={7}
        >
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={simData} margin={{ left: -10, right: 4, top: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip formatter={(v: number) => mil(v)} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="aVencer" name="Duplicatas a vencer" stackId="a" fill="#8b929c" />
                <Bar dataKey="abertos" name="Pedidos abertos" stackId="a" fill="var(--primary)" radius={clientCarts.length ? 0 : [3, 3, 0, 0]} />
                {clientCarts.length > 0 && (
                  <Bar dataKey="carrinho" name="Carrinho (simulado)" stackId="a" fill="#e8b04a" radius={[3, 3, 0, 0]} />
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
          {clientCarts.length === 0 ? (
            <p className="text-muted-foreground mt-2" style={{ fontSize: "0.75rem" }}>
              O carrinho está vazio.{" "}
              <button onClick={() => onNavigate("catalog")} className="text-primary underline underline-offset-2">
                Adicione produtos no catálogo
              </button>{" "}
              para simular o pedido novo.
            </p>
          ) : (
            <p className="text-muted-foreground mt-2" style={{ fontSize: "0.75rem" }}>
              Simulando o pedido novo com {clientCarts.length} {clientCarts.length === 1 ? "carrinho" : "carrinhos"} ({cartPairs} pares ·{" "}
              <span className="text-foreground" style={{ fontWeight: 600 }}>{brl(cartTotal)}</span>), em 5 parcelas.{" "}
              <button onClick={() => onNavigate("carts")} className="text-primary underline underline-offset-2">Ver carrinhos</button>
              {" · "}
              <button onClick={() => onNavigate("catalog")} className="text-primary underline underline-offset-2">Adicionar mais produtos</button>
            </p>
          )}
        </Card>

      </div>
      <Dialog open={notasOpen} onOpenChange={setNotasOpen}>
        <DialogContent className="max-w-xl gap-0 p-0 overflow-hidden max-h-[85vh] flex flex-col" aria-describedby="notas-desc">
          <div className="px-6 pt-5 pb-3 border-b border-border">
            <DialogTitle style={{ fontSize: "1.05rem", fontWeight: 600 }}>Observações e Considerações</DialogTitle>
            <DialogDescription id="notas-desc" className="text-muted-foreground mt-1" style={{ fontSize: "0.78rem" }}>
              {selectedClient.name} · qualquer área pode registrar incidentes e observações. Demo: nada é enviado.
            </DialogDescription>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
            {notas.map((n) => (
              <div key={n.id} className="rounded-lg border border-border p-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-foreground" style={{ fontSize: "0.82rem", fontWeight: 600 }}>{n.autor}</span>
                  <span className="px-2 py-0.5 rounded-full bg-secondary text-muted-foreground" style={{ fontSize: "0.65rem", fontWeight: 600 }}>{n.area}</span>
                  <span className={`px-2 py-0.5 rounded-full ${n.tipo === "Incidente" ? "bg-amber-500/15 text-amber-600" : "bg-primary/10 text-primary"}`} style={{ fontSize: "0.65rem", fontWeight: 600 }}>{n.tipo}</span>
                  <span className="text-muted-foreground ml-auto" style={{ fontSize: "0.7rem" }}>{fmtQuando(n.quando)}</span>
                </div>
                <p className="text-foreground mt-1.5" style={{ fontSize: "0.85rem", lineHeight: 1.5 }}>{n.texto}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-border px-6 py-4 space-y-2.5">
            <p className="text-muted-foreground" style={{ fontSize: "0.72rem" }}>
              Registrando como <strong className="text-foreground">{autorLogado[profile].autor}</strong> · {autorLogado[profile].area}
            </p>
            <textarea
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              rows={3}
              placeholder="Escreva uma observação ou o relato de um incidente"
              className="w-full px-3 py-2 rounded-lg border border-border bg-input-background outline-none focus:border-primary resize-none"
              style={{ fontSize: "0.85rem" }}
            />
            <div className="flex items-center justify-between gap-3">
              <div className="flex gap-1.5">
                {(["Observação", "Incidente"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTipo(t)}
                    className={`px-3 py-1 rounded-full transition-colors ${tipo === t ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`}
                    style={{ fontSize: "0.75rem", fontWeight: 500 }}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <button
                onClick={enviar}
                disabled={!texto.trim()}
                className="h-9 px-4 rounded-lg bg-primary text-primary-foreground disabled:opacity-40 inline-flex items-center gap-1.5"
                style={{ fontSize: "0.82rem", fontWeight: 600 }}
              >
                <Send className="w-3.5 h-3.5" /> Registrar
              </button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
