import { useInicio } from './container';
import './style.css';

export function Inicio() {
  const { titulo, texto } = useInicio();
  return (
    <main className="ts-inicio">
      <h1 className="ts-inicio__titulo">{titulo}</h1>
      <p className="ts-inicio__texto">{texto}</p>
    </main>
  );
}
