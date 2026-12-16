/**
 * Posição dos filtros do catálogo.
 * Padrão: barra inferior. Use ?filtros=lateral na URL para ver o menu lateral anterior.
 */
export const FILTERS_BOTTOM_BAR =
  typeof window === "undefined" || new URLSearchParams(window.location.search).get("filtros") !== "lateral";
