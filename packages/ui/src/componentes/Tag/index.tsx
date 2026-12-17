import type { ReactNode } from 'react';

import { useTag, type TagTone } from './container';
import './style.css';

export function Tag({ tone = 'neutral', children, className }: { tone?: TagTone; children: ReactNode; className?: string }) {
  const { classe } = useTag({ tone, className });
  return <span className={classe}>{children}</span>;
}
