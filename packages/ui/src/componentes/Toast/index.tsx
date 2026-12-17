import { useToast } from './container';
import './style.css';

export function Toast({ text }: { text: string }) {
  const { visivel } = useToast(text);
  return (
    <div role="status" aria-live="polite" className="ts-toast">
      {visivel && <div className="ts-toast__caixa">{text}</div>}
    </div>
  );
}
