import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import { PriceVisibilityProvider } from "./app/lib/priceVisibility.tsx";
import { DeviceFrame } from "./app/components/DeviceFrame.tsx";
import "./styles/index.css";

// Em telas grandes, mostra o app centralizado numa moldura de iPad.
// Use ?frame=0 na URL para ver sem a moldura.
const isTopWindow = window.self === window.top;
const wantsFrame = new URLSearchParams(window.location.search).get("frame") !== "0";
const showFrame = isTopWindow && wantsFrame && window.innerWidth > 1100;

createRoot(document.getElementById("root")!).render(showFrame ? <DeviceFrame /> : <PriceVisibilityProvider><App /></PriceVisibilityProvider>);
