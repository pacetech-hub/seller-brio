import { useState } from "react";
import { Sparkles, Send } from "lucide-react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
} from "recharts";
import type { Client } from "../data/mockData";
import type { View } from "./Sidebar";

interface Props {
  onNavigate: (view: View) => void;
  selectedClient: Client | null;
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

const vencimentos = [
  { mes: "jan/27", aVencer: 60000, abertos: 0 },
  { mes: "fev/27", aVencer: 55000, abertos: 0 },
  { mes: "mar/27", aVencer: 48000, abertos: 20000 },
  { mes: "abr/27", aVencer: 40000, abertos: 25000 },
  { mes: "mai/27", aVencer: 30000, abertos: 25000 },
  { mes: "jun/27", aVencer: 20000, abertos: 20000 },
  { mes: "jul/27", aVencer: 10000, abertos: 15000 },
];

const mensagensIniciais = [
  { de: "Regional", lado: "esq", texto: "Loja com bom giro. Vale levar a coleção nova." },
  { de: "Representante", lado: "dir", texto: "Combinado. Passo na loja esta semana." },
  { de: "Cobrança", lado: "esq", texto: "Nada em aberto por aqui. O cliente paga em dia." },
];

function Card({ title, hint, span = 12, children }: { title: string; hint?: string; span?: number; children: React.ReactNode }) {
  const colMap: Record<number, string> = { 4: "lg:col-span-4", 5: "lg:col-span-5", 6: "lg:col-span-6", 7: "lg:col-span-7", 12: "lg:col-span-12" };
  return (
    <div className={`bg-card border border-border rounded-xl p-5 ${colMap[span] || "lg:col-span-12"}`}>
      <h3 className="text-foreground" style={{ fontWeight: 600, fontSize: "0.9rem" }}>{title}</h3>
      {hint && <p className="text-muted-foreground mt-1" style={{ fontSize: "0.72rem" }}>{hint}</p>}
      <div className="mt-3">{children}</div>
    </div>
  );
}

function Tile({ lab, val, sub, tone }: { lab: string; val: string; sub?: string; tone?: "pos" | "warn" }) {
  const cls = tone === "pos" ? "text-emerald-600" : tone === "warn" ? "text-amber-500" : "text-foreground";
  return (
    <div className="bg-card border border-border rounded-xl p-4">
      <div className="text-muted-foreground" style={{ fontSize: "0.72rem", fontWeight: 500 }}>{lab}</div>
      <div className={cls} style={{ fontSize: "1.25rem", fontWeight: 700, letterSpacing: "-0.02em" }}>{val}</div>
      {sub && <div className="text-muted-foreground mt-0.5" style={{ fontSize: "0.68rem" }}>{sub}</div>}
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

export function ClientAnalysisPage({ onNavigate, selectedClient }: Props) {
  const [mensagens, setMensagens] = useState(mensagensIniciais);
  const [texto, setTexto] = useState("");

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
    setMensagens((m) => [...m, { de: "Representante", lado: "dir", texto: texto.trim() }]);
    setTexto("");
  };

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-[1400px] mx-auto">
      {/* Cabeçalho do cliente */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h2 className="text-foreground" style={{ fontSize: "1.25rem", fontWeight: 700 }}>{selectedClient.name}</h2>
        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600" style={{ fontSize: "0.68rem", fontWeight: 600 }}>Em dia</span>
        <span className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>
          {selectedClient.city}/{selectedClient.state} · CNPJ {selectedClient.cnpj} · dados simulados
        </span>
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
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Tile lab="Limite" val={brl(limite)} />
        <Tile lab="Saldo do limite" val={brl(saldo)} tone="pos" sub={`${100 - pctUsado}% disponível`} />
        <Tile lab="Duplicatas a vencer" val={brl(duplicatas)} />
        <Tile lab="Vencido" val={brl(0)} tone="pos" sub="Nenhum título em atraso" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <Card title="Compras" span={6}>
          <Row lab="Primeira compra" val="out/18" />
          <Row lab="Última compra" val="nov/26" />
          <Row lab="Maior mês" val={`out/25 · ${brl(146000)}`} />
          <Row lab="Faturamento 6 meses" val={brl(582000)} />
          <Row lab="Faturamento 12 meses" val={brl(1103000)} />
        </Card>

        <Card title="Limite" span={6}>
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

        <Card title="Exposição" span={5}>
          <Row lab="Duplicatas total" val={brl(263000)} />
          <Row lab="A vencer" val={brl(263000)} />
          <Row lab="Vencido" val={brl(0)} />
          <p className="text-foreground pt-3 pb-1" style={{ fontSize: "0.78rem", fontWeight: 600 }}>Negociações</p>
          <Row lab="DDN" val={brl(18000)} />
        </Card>

        <Card title="Pontualidade de pagamentos" span={7}>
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
                  <th className="text-right py-2" style={{ fontWeight: 600 }}>Mercado</th>
                </tr>
              </thead>
              <tbody>
                {historico.map((r) => (
                  <tr key={r.mes} className="border-b border-border/50 last:border-0">
                    <td className="py-2 text-foreground">{r.mes}</td>
                    <td className="py-2 text-right text-foreground">{r.faturado.toLocaleString("pt-BR")}</td>
                    <td className="py-2 text-right text-foreground">{r.liquidado.toLocaleString("pt-BR")}</td>
                    <td className="py-2 text-right text-muted-foreground">{r.mercado.toLocaleString("pt-BR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Próximos vencimentos" span={5}>
          <div className="grid grid-cols-1">
            {vencimentos.map((v) => (
              <Row key={v.mes} lab={v.mes} val={brl(v.aVencer)} />
            ))}
          </div>
        </Card>

        <Card
          title="Simulação do pedido"
          hint="Vencimentos dos próximos 7 meses. O pedido novo entra em 5 parcelas iguais (90, 120, 150, 180 e 210 dias)."
          span={7}
        >
          <div style={{ height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vencimentos} margin={{ left: -10, right: 4, top: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip formatter={(v: number) => mil(v)} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="aVencer" name="Duplicatas a vencer" stackId="a" fill="#8b929c" />
                <Bar dataKey="abertos" name="Pedidos abertos" stackId="a" fill="var(--primary)" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-muted-foreground mt-2" style={{ fontSize: "0.75rem" }}>
            O carrinho está vazio.{" "}
            <button onClick={() => onNavigate("catalog")} className="text-primary underline underline-offset-2">
              Adicione produtos no catálogo
            </button>{" "}
            para simular o pedido novo.
          </p>
        </Card>

        <Card title="Chat do cliente" hint="Regional, representante, crédito e cobrança. Demo: nada é enviado." span={12}>
          <div className="space-y-2.5">
            {mensagens.map((m, i) => (
              <div key={i} className={`flex ${m.lado === "dir" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-lg px-3 py-2 ${m.lado === "dir" ? "bg-primary/10" : "bg-secondary/60"}`}>
                  <p className="text-muted-foreground" style={{ fontSize: "0.65rem", fontWeight: 600 }}>{m.de}</p>
                  <p className="text-foreground" style={{ fontSize: "0.85rem" }}>{m.texto}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-4">
            <input
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && enviar()}
              placeholder="Mensagem como Representante"
              className="flex-1 h-10 px-3 rounded-lg border border-border bg-input-background outline-none focus:border-primary"
              style={{ fontSize: "0.85rem" }}
            />
            <button
              onClick={enviar}
              disabled={!texto.trim()}
              className="h-10 px-4 rounded-lg bg-primary text-primary-foreground disabled:opacity-40 inline-flex items-center gap-1.5"
              style={{ fontSize: "0.82rem", fontWeight: 600 }}
            >
              <Send className="w-3.5 h-3.5" /> Enviar
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
