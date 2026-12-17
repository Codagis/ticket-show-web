export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

export const foco =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export const campo =
  'w-full min-h-[42px] rounded-input border border-input bg-surface px-3 text-sm text-ink placeholder:text-muted ' +
  'focus:outline-2 focus:outline-offset-1 focus:outline-accent disabled:cursor-not-allowed disabled:bg-soft ' +
  'aria-invalid:border-danger';
