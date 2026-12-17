import { useToast } from './container';
import './style.css';

/** Aviso rápido. Mantenha o componente montado e troque só o texto: o leitor de tela anuncia a mudança. */
export function Toast({ text }: { text: string }) {
  const { visivel } = useToast(text);
  return (
    <div role="status" aria-live="polite" className="ts-toast">
      {visivel && <div className="ts-toast__caixa">{text}</div>}
    </div>
  );
}
