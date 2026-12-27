import { useLiveRegion } from './container';
import './style.css';

export interface LiveRegionProps {
  text: string;
  assertive?: boolean;
  visuallyHidden?: boolean;
}

export function LiveRegion({ text, assertive = false, visuallyHidden = false }: LiveRegionProps) {
  const { papel, nivel, classe } = useLiveRegion(assertive, visuallyHidden);
  return (
    <p role={papel} aria-live={nivel} aria-atomic="true" className={classe}>
      {text}
    </p>
  );
}
