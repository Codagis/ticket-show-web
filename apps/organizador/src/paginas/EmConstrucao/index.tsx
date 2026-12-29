import { useEmConstrucao } from './container';
import './style.css';

export default function EmConstrucao({ titulo: tituloDaArea }: { titulo: string }) {
  const { titulo, texto } = useEmConstrucao(tituloDaArea);
  return (
    <section className="ts-pg-em-construcao">
      <h1 className="ts-pg-em-construcao__titulo">{titulo}</h1>
      <p className="ts-pg-em-construcao__texto">{texto}</p>
    </section>
  );
}
