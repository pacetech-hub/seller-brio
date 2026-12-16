import { createContext, useContext, useState, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { formatCurrency } from "../data/mockData";

/** Mostrar/ocultar preços (útil quando o rep exibe o catálogo ao cliente). */
interface PriceCtx { show: boolean; toggle: () => void; fmt: (n: number) => string }

const Ctx = createContext<PriceCtx>({ show: true, toggle: () => {}, fmt: formatCurrency });

const KEY = "seller:showPrices";

export function PriceVisibilityProvider({ children }: { children: ReactNode }) {
  const [show, setShow] = useState(() => {
    try { return sessionStorage.getItem(KEY) !== "0"; } catch { return true; }
  });
  const toggle = () => setShow(v => {
    const next = !v;
    try { sessionStorage.setItem(KEY, next ? "1" : "0"); } catch { /* ignore */ }
    return next;
  });
  const fmt = (n: number) => (show ? formatCurrency(n) : "R$ ••••");
  return <Ctx.Provider value={{ show, toggle, fmt }}>{children}</Ctx.Provider>;
}

export const usePrice = () => useContext(Ctx);

export function PriceToggle({ className = "" }: { className?: string }) {
  const { show, toggle } = usePrice();
  const label = show ? "Ocultar preços" : "Mostrar preços";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      aria-pressed={!show}
      className={`flex items-center justify-center rounded-lg border transition-colors ${show ? 'border-border bg-card text-muted-foreground hover:text-foreground' : 'border-primary/50 bg-primary/10 text-primary'} ${className}`}
    >
      {show ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
    </button>
  );
}
