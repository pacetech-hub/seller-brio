import { useEffect, useRef, type HTMLAttributes, type ReactNode } from "react";

/**
 * Faixa com rolagem lateral "de tablet": sem barra de rolagem, arrastando com o dedo
 * (nativo no toque) ou com o mouse (implementado aqui, com inércia ao soltar).
 */
export function DragScroll({ children, className = "", ...rest }: { children: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let down = false;
    let moved = false;
    let startX = 0;
    let startScroll = 0;
    let lastX = 0;
    let lastT = 0;
    let velocity = 0;
    let raf = 0;

    const stopInertia = () => cancelAnimationFrame(raf);

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return; // toque já rola nativamente
      stopInertia();
      down = true;
      moved = false;
      startX = lastX = e.clientX;
      startScroll = el.scrollLeft;
      lastT = performance.now();
      velocity = 0;
    };

    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 4) {
        moved = true;
        el.style.scrollSnapType = "none";
        el.style.cursor = "grabbing";
        el.setPointerCapture?.(e.pointerId);
      }
      if (!moved) return;
      el.scrollLeft = startScroll - dx;
      const now = performance.now();
      velocity = (lastX - e.clientX) / Math.max(1, now - lastT);
      lastX = e.clientX;
      lastT = now;
    };

    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      el.releasePointerCapture?.(e.pointerId);
      el.style.cursor = "";
      if (!moved) return;
      let v = velocity * 16; // px por quadro
      const step = () => {
        v *= 0.95;
        el.scrollLeft += v;
        if (Math.abs(v) > 0.4) raf = requestAnimationFrame(step);
        else el.style.scrollSnapType = "";
      };
      raf = requestAnimationFrame(step);
    };

    // Depois de arrastar, não deixa o clique "vazar" para o botão/imagem embaixo.
    const onClickCapture = (e: MouseEvent) => {
      if (moved) {
        e.stopPropagation();
        e.preventDefault();
        moved = false;
      }
    };

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("click", onClickCapture, true);
    el.addEventListener("wheel", stopInertia, { passive: true });
    return () => {
      stopInertia();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("click", onClickCapture, true);
      el.removeEventListener("wheel", stopInertia);
    };
  }, []);

  return (
    <div
      ref={ref}
      onDragStart={(e) => e.preventDefault()}
      className={`overflow-x-auto select-none cursor-grab [scrollbar-width:none] [&::-webkit-scrollbar]:hidden snap-x snap-proximity scroll-pl-5 md:scroll-pl-8 ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
