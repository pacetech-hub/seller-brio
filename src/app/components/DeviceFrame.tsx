// Largura de um iPad mini em retrato (744 px): abaixo do breakpoint md, então o menu
// do topo mostra só os ícones e o menu lateral vira o botão de hambúrguer.
const DEVICE_WIDTH = 744;

/**
 * Mostra o app numa coluna centralizada com a largura de um tablet, ocupando toda a
 * altura da janela. Usa um iframe para que os breakpoints responsivos reajam à
 * largura do tablet (e não à da janela), sem reduzir nem ampliar a tela.
 */
export function DeviceFrame() {
  return (
    <div className="fixed inset-0 flex justify-center bg-neutral-200">
      <iframe
        title="Pace Seller"
        src={window.location.href}
        style={{ width: DEVICE_WIDTH, maxWidth: "100%", height: "100%", border: 0, background: "white" }}
        className="shadow-2xl"
      />
    </div>
  );
}
