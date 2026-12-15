import { useEffect, useState } from "react";

// Resolução de um iPad em retrato (768 x 1024): ativa as regras responsivas de tablet (md).
const DEVICE_WIDTH = 768;
const DEVICE_HEIGHT = 1024;
const MARGIN = 32;

/**
 * Mostra o app dentro de um "iPad" centralizado. Usa um iframe para que os
 * breakpoints responsivos reajam à largura do tablet, não à da janela.
 */
export function DeviceFrame() {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const update = () =>
      setScale(
        Math.min(
          1,
          (window.innerWidth - MARGIN) / DEVICE_WIDTH,
          (window.innerHeight - MARGIN) / DEVICE_HEIGHT,
        ),
      );
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-neutral-200 overflow-hidden">
      <div
        style={{
          width: DEVICE_WIDTH,
          height: DEVICE_HEIGHT,
          transform: `scale(${scale})`,
          transformOrigin: "center",
          flexShrink: 0,
        }}
        className="rounded-[28px] overflow-hidden bg-white shadow-2xl ring-1 ring-black/10"
      >
        <iframe
          title="Pace Seller"
          src={window.location.href}
          width={DEVICE_WIDTH}
          height={DEVICE_HEIGHT}
          style={{ border: 0, display: "block" }}
        />
      </div>
    </div>
  );
}
