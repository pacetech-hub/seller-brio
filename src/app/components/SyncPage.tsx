import { useEffect, useRef, useState } from "react";
import { Wifi, WifiOff, Download, Upload, RefreshCw, CheckCircle2, Clock, AlertTriangle, Loader2 } from "lucide-react";

// Tela de sincronização (demo). No app mobile funcionando offline: a carga inicial traz os dados
// para o aparelho e as devoluções enviam ao sistema o que foi feito sem rede.

type Estado = "ok" | "pendente" | "sincronizando" | "erro";

type Carga = { id: string; nome: string; detalhe: string; tamanho: string; registros: number; ultima: string | null; estado: Estado };
type Envio = { id: string; tipo: string; descricao: string; criado: string; estado: Estado; erro?: string };

const cargasIniciais: Carga[] = [
  { id: "c1", nome: "Catálogo de produtos", detalhe: "Produtos, referências, grades e estilos das marcas liberadas", tamanho: "4,2 MB", registros: 94, ultima: "15/12/2026 07:58", estado: "ok" },
  { id: "c2", nome: "Imagens dos produtos", detalhe: "Fotos em baixa resolução para uso offline", tamanho: "38,6 MB", registros: 94, ultima: "15/12/2026 07:58", estado: "ok" },
  { id: "c3", nome: "Carteira de clientes", detalhe: "Clientes, limites, vencimentos e observações", tamanho: "1,1 MB", registros: 16, ultima: "15/12/2026 07:57", estado: "ok" },
  { id: "c4", nome: "Tabelas de preço e políticas", detalhe: "Tabelas, descontos e condições de pagamento", tamanho: "0,3 MB", registros: 4, ultima: "14/12/2026 18:20", estado: "pendente" },
  { id: "c5", nome: "Estoque e disponibilidade", detalhe: "Grades disponíveis por produto", tamanho: "0,9 MB", registros: 94, ultima: "14/12/2026 18:20", estado: "pendente" },
  { id: "c6", nome: "Histórico de pedidos", detalhe: "Últimos 12 meses dos clientes da carteira", tamanho: "2,4 MB", registros: 212, ultima: "15/12/2026 07:57", estado: "ok" },
];

const enviosIniciais: Envio[] = [
  { id: "e1", tipo: "Pedido", descricao: "Pedido do Calçadão Paulista LTDA · 124 pares · R$ 10.540,00", criado: "15/12/2026 09:14", estado: "pendente" },
  { id: "e2", tipo: "Pedido", descricao: "Pedido do Shoestore Norte · 86 pares · R$ 7.310,00", criado: "15/12/2026 09:41", estado: "pendente" },
  { id: "e3", tipo: "Observação", descricao: "Nota sobre Passo Certo Campinas (Representante)", criado: "15/12/2026 10:02", estado: "pendente" },
  { id: "e4", tipo: "Carrinho", descricao: "Carrinho salvo do Pé de Anjo Brasília · 3 itens", criado: "15/12/2026 10:20", estado: "pendente" },
  { id: "e5", tipo: "Visita", descricao: "Check-in na loja Estilo Kids SP", criado: "15/12/2026 11:05", estado: "erro", erro: "Cliente não encontrado no sistema. Reenvie após a próxima carga." },
  { id: "e6", tipo: "Pedido", descricao: "Pedido do Mundo dos Sapatos RJ · 168 pares · R$ 14.616,00", criado: "14/12/2026 17:48", estado: "ok" },
];

const agora = () => {
  const d = new Date();
  return d.toLocaleDateString("pt-BR") + " " + d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
};

function Badge({ estado, erro }: { estado: Estado; erro?: boolean }) {
  const map: Record<Estado, { label: string; cls: string; Icon: React.ComponentType<{ className?: string }> }> = {
    ok: { label: "Sincronizado", cls: "bg-emerald-500/10 text-emerald-600", Icon: CheckCircle2 },
    pendente: { label: "Pendente", cls: "bg-amber-500/15 text-amber-600", Icon: Clock },
    sincronizando: { label: "Sincronizando", cls: "bg-primary/10 text-primary", Icon: Loader2 },
    erro: { label: "Com erro", cls: "bg-red-500/10 text-red-600", Icon: AlertTriangle },
  };
  const m = map[estado];
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full whitespace-nowrap ${m.cls}`} style={{ fontSize: "0.68rem", fontWeight: 600 }}>
      <m.Icon className={`w-3 h-3 ${estado === "sincronizando" ? "animate-spin" : ""}`} />
      {erro ? "Com erro" : m.label}
    </span>
  );
}

export function SyncPage() {
  const [online, setOnline] = useState(true);
  const [cargas, setCargas] = useState(cargasIniciais);
  const [envios, setEnvios] = useState(enviosIniciais);
  const [rodando, setRodando] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const pendCargas = cargas.filter((c) => c.estado === "pendente").length;
  const pendEnvios = envios.filter((e) => e.estado === "pendente" || e.estado === "erro").length;
  const ultima = cargas.map((c) => c.ultima).filter(Boolean).sort().slice(-1)[0];

  const agendar = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  const sincronizarTudo = () => {
    if (!online || rodando) return;
    setRodando(true);
    setCargas((c) => c.map((x) => (x.estado === "pendente" ? { ...x, estado: "sincronizando" } : x)));
    setEnvios((e) => e.map((x) => (x.estado === "pendente" ? { ...x, estado: "sincronizando" } : x)));
    agendar(() => {
      setCargas((c) => c.map((x) => (x.estado === "sincronizando" ? { ...x, estado: "ok", ultima: agora() } : x)));
      setEnvios((e) => e.map((x) => (x.estado === "sincronizando" ? { ...x, estado: "ok" } : x)));
      setRodando(false);
    }, 1800);
  };

  const reenviar = (id: string) => {
    if (!online) return;
    setEnvios((e) => e.map((x) => (x.id === id ? { ...x, estado: "sincronizando", erro: undefined } : x)));
    agendar(() => setEnvios((e) => e.map((x) => (x.id === id ? { ...x, estado: "ok" } : x))), 1200);
  };

  const th = "text-left py-2 text-muted-foreground";

  return (
    <div className="p-4 md:p-6 space-y-4 max-w-[1400px] mx-auto w-full">
      {/* Situação */}
      <div className="bg-card border border-border rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className={`w-10 h-10 rounded-full flex items-center justify-center ${online ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/15 text-amber-600"}`}>
            {online ? <Wifi className="w-5 h-5" /> : <WifiOff className="w-5 h-5" />}
          </span>
          <div>
            <p className="text-foreground" style={{ fontSize: "0.95rem", fontWeight: 700 }}>
              {online ? "Conectado à rede" : "Sem rede · trabalhando offline"}
            </p>
            <p className="text-muted-foreground" style={{ fontSize: "0.75rem" }}>
              Última carga completa: {ultima ?? "—"} · {pendEnvios} envio(s) aguardando · {pendCargas} carga(s) desatualizada(s)
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setOnline((o) => !o)}
            className="px-3 py-2 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground"
            style={{ fontSize: "0.78rem", fontWeight: 500 }}
            title="Simula perder e recuperar a conexão"
          >
            {online ? "Simular modo offline" : "Voltar a ficar online"}
          </button>
          <button
            onClick={sincronizarTudo}
            disabled={!online || rodando || (pendCargas === 0 && pendEnvios === 0)}
            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground disabled:opacity-40 inline-flex items-center gap-2"
            style={{ fontSize: "0.82rem", fontWeight: 600 }}
          >
            <RefreshCw className={`w-4 h-4 ${rodando ? "animate-spin" : ""}`} />
            {rodando ? "Sincronizando…" : "Sincronizar agora"}
          </button>
        </div>
      </div>

      {!online && (
        <p className="text-amber-600 bg-amber-500/10 rounded-lg px-4 py-2.5" style={{ fontSize: "0.78rem" }}>
          Sem rede, o app continua funcionando com os dados já baixados. Pedidos, carrinhos e observações ficam guardados no aparelho e são enviados automaticamente quando a conexão voltar.
        </p>
      )}

      {/* Carga inicial (sistema → app) */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center gap-2">
          <Download className="w-4 h-4 text-primary" />
          <h3 className="text-foreground" style={{ fontWeight: 600, fontSize: "0.9rem" }}>Carga inicial · sistema para o app</h3>
        </div>
        <p className="text-muted-foreground mt-1" style={{ fontSize: "0.72rem" }}>Dados baixados para o aparelho, usados quando não há rede.</p>
        <div className="overflow-x-auto mt-3">
          <table className="w-full" style={{ fontSize: "0.78rem" }}>
            <thead>
              <tr className="border-b border-border">
                <th className={th} style={{ fontWeight: 600 }}>Item</th>
                <th className={`${th} text-right`} style={{ fontWeight: 600 }}>Registros</th>
                <th className={`${th} text-right pl-4`} style={{ fontWeight: 600 }}>Tamanho</th>
                <th className={th} style={{ fontWeight: 600, paddingLeft: 16 }}>Última carga</th>
                <th className={th} style={{ fontWeight: 600 }}>Situação</th>
              </tr>
            </thead>
            <tbody>
              {cargas.map((c) => (
                <tr key={c.id} className="border-b border-border/50 last:border-0 align-top">
                  <td className="py-2.5 pr-3">
                    <p className="text-foreground" style={{ fontWeight: 600 }}>{c.nome}</p>
                    <p className="text-muted-foreground" style={{ fontSize: "0.7rem" }}>{c.detalhe}</p>
                  </td>
                  <td className="py-2.5 text-right text-foreground">{c.registros}</td>
                  <td className="py-2.5 text-right text-foreground pl-4">{c.tamanho}</td>
                  <td className="py-2.5 text-foreground" style={{ paddingLeft: 16 }}>{c.ultima ?? "—"}</td>
                  <td className="py-2.5"><Badge estado={c.estado} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Devoluções (app → sistema) */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center gap-2">
          <Upload className="w-4 h-4 text-primary" />
          <h3 className="text-foreground" style={{ fontWeight: 600, fontSize: "0.9rem" }}>Devoluções · app para o sistema</h3>
        </div>
        <p className="text-muted-foreground mt-1" style={{ fontSize: "0.72rem" }}>O que foi feito no aparelho e ainda precisa chegar ao sistema.</p>
        <div className="overflow-x-auto mt-3">
          <table className="w-full" style={{ fontSize: "0.78rem" }}>
            <thead>
              <tr className="border-b border-border">
                <th className={th} style={{ fontWeight: 600 }}>Tipo</th>
                <th className={th} style={{ fontWeight: 600 }}>Descrição</th>
                <th className={th} style={{ fontWeight: 600 }}>Criado em</th>
                <th className={th} style={{ fontWeight: 600 }}>Situação</th>
                <th className={th} />
              </tr>
            </thead>
            <tbody>
              {envios.map((e) => (
                <tr key={e.id} className="border-b border-border/50 last:border-0 align-top">
                  <td className="py-2.5 pr-3 text-foreground whitespace-nowrap" style={{ fontWeight: 600 }}>{e.tipo}</td>
                  <td className="py-2.5 pr-3">
                    <p className="text-foreground">{e.descricao}</p>
                    {e.erro && <p className="text-red-600 mt-0.5" style={{ fontSize: "0.7rem" }}>{e.erro}</p>}
                  </td>
                  <td className="py-2.5 pr-3 text-foreground whitespace-nowrap">{e.criado}</td>
                  <td className="py-2.5 pr-3"><Badge estado={e.estado} /></td>
                  <td className="py-2.5 text-right">
                    {e.estado === "erro" && (
                      <button
                        onClick={() => reenviar(e.id)}
                        disabled={!online}
                        className="px-2.5 py-1 rounded-lg border border-border text-foreground hover:bg-secondary/60 disabled:opacity-40"
                        style={{ fontSize: "0.72rem", fontWeight: 500 }}
                      >
                        Reenviar
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-muted-foreground" style={{ fontSize: "0.7rem" }}>Dados simulados. Nesta demonstração nada é enviado ou baixado de verdade.</p>
    </div>
  );
}
