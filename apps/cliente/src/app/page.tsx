import { formatarCentavos } from '@ticketshow/utils';

export default function Inicio() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-2xl font-bold text-ink">Ticket Show</h1>
      <p className="text-muted">Esqueleto do site público. Ingressos a partir de {formatarCentavos(2990)}.</p>
    </main>
  );
}
