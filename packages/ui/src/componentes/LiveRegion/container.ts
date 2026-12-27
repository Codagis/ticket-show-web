export function useLiveRegion(assertive: boolean, visuallyHidden: boolean) {
  return {
    papel: assertive ? 'alert' : 'status',
    nivel: assertive ? ('assertive' as const) : ('polite' as const),
    classe: visuallyHidden ? 'ts-anuncio ts-anuncio--oculto' : 'ts-anuncio',
  };
}
