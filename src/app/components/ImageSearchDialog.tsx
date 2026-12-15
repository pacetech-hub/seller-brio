import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "./ui/dialog";
import { Checkbox } from "./ui/checkbox";

interface ImageSearchDialogProps {
  open: boolean;
  imageUrl: string | null;
  brands: string[];
  onCancel: () => void;
  onSearch: (selectedBrands: string[]) => void;
}

export function ImageSearchDialog({ open, imageUrl, brands, onCancel, onSearch }: ImageSearchDialogProps) {
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    if (open) setSelected([]);
  }, [open, imageUrl]);

  const allSelected = selected.length === brands.length;
  const toggle = (b: string) =>
    setSelected((cur) => (cur.includes(b) ? cur.filter((x) => x !== b) : [...cur, b]));

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onCancel()}>
      <DialogContent className="max-w-md gap-0 p-0 overflow-hidden" aria-describedby="image-search-desc">
        <div className="px-6 pt-5 pb-4">
          <DialogTitle style={{ fontSize: "1.15rem", fontWeight: 600 }}>Imagem carregada</DialogTitle>
        </div>

        <div className="mx-6 rounded-lg bg-secondary/60 p-4 flex items-center gap-4">
          {imageUrl && (
            <img src={imageUrl} alt="Imagem enviada" className="w-24 h-24 object-contain rounded bg-white border border-border shrink-0" />
          )}
          <DialogDescription id="image-search-desc" className="text-foreground" style={{ fontSize: "0.85rem", lineHeight: 1.5 }}>
            Antes de buscar os <strong>produtos semelhantes</strong>, refine a busca selecionando as <strong>marcas</strong> desejadas.
          </DialogDescription>
        </div>

        <div className="px-6 pt-5 pb-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-foreground" style={{ fontSize: "0.85rem", fontWeight: 700 }}>Marcas</span>
            <button
              onClick={() => setSelected([])}
              className="text-primary"
              style={{ fontSize: "0.72rem", fontWeight: 600, letterSpacing: "0.05em" }}
            >
              LIMPAR
            </button>
          </div>
          <div className="space-y-1 max-h-[40vh] overflow-y-auto">
            <label className="flex items-center gap-3 py-1.5 cursor-pointer" style={{ fontSize: "0.9rem" }}>
              <Checkbox checked={allSelected} onCheckedChange={(c) => setSelected(c ? [...brands] : [])} />
              Todas as Marcas
            </label>
            {brands.map((b) => (
              <label key={b} className="flex items-center gap-3 py-1.5 cursor-pointer" style={{ fontSize: "0.9rem" }}>
                <Checkbox checked={selected.includes(b)} onCheckedChange={() => toggle(b)} />
                {b}
              </label>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4">
          <button onClick={onCancel} className="px-4 py-2 text-primary" style={{ fontSize: "0.85rem", fontWeight: 600, letterSpacing: "0.04em" }}>
            CANCELAR
          </button>
          <button
            onClick={() => onSearch(selected.length ? selected : [...brands])}
            className="px-6 py-2.5 rounded-md bg-primary text-primary-foreground hover:bg-primary/90"
            style={{ fontSize: "0.85rem", fontWeight: 600, letterSpacing: "0.04em" }}
          >
            BUSCAR
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
