/** Aviso rápido. Mantenha o componente montado e troque só o texto: o leitor de tela anuncia a mudança. */
export function Toast({ text }: { text: string }) {
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed bottom-6 left-1/2 z-60 -translate-x-1/2">
      {text && <div className="max-w-[calc(100vw-32px)] rounded-xl bg-ink px-5 py-3.5 text-sm text-white">{text}</div>}
    </div>
  );
}
