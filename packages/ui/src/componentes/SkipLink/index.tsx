import { useSkipLink } from './container';
import './style.css';

export interface SkipLinkProps {
  target?: string;
  label?: string;
}

export function SkipLink({ target = 'conteudo', label = 'Pular para o conteúdo' }: SkipLinkProps) {
  const { href } = useSkipLink(target);
  return (
    <a href={href} className="ts-pular">
      {label}
    </a>
  );
}
