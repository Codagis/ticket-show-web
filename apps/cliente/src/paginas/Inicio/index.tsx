import { useInicio } from './container';
import './style.css';

export default function Inicio() {
  const { titulo, texto } = useInicio();
  return (
    <main className="ts-pg-inicio">
      <h1 className="ts-pg-inicio__titulo">{titulo}</h1>
      <p className="ts-pg-inicio__texto">{texto}</p>
    </main>
  );
}
