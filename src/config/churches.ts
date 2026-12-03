import type { ChurchGroup } from '@/types';

export interface ChurchStyle {
  label: string;
  /** Pill / badge classes */
  badge: string;
  /** Solid background (buttons, big result cards) */
  solid: string;
  /** Soft tinted background (cards) */
  soft: string;
  /** Text colour */
  text: string;
  /** Hex colour for charts (same as the CSS tokens in index.css, light mode) */
  chart: string;
}

/**
 * Church 1 = logo blue, Church 2 = logo orange (opposites on the colour wheel).
 * Colours come from the --church-* tokens in index.css, so dark mode works automatically.
 * Keep full class names so Tailwind can see them.
 */
export const CHURCHES: Record<ChurchGroup, ChurchStyle> = {
  'Church 1': {
    label: 'Church 1',
    badge: 'border-church-1/20 bg-church-1-soft text-church-1-ink',
    solid: 'bg-church-1 text-church-1-foreground',
    soft: 'bg-church-1-soft',
    text: 'text-church-1-ink',
    chart: '#14297e',
  },
  'Church 2': {
    label: 'Church 2',
    badge: 'border-church-2/30 bg-church-2-soft text-church-2-ink',
    solid: 'bg-church-2 text-church-2-foreground',
    soft: 'bg-church-2-soft',
    text: 'text-church-2-ink',
    chart: '#ee7d2b',
  },
};

export const CHURCH_GROUPS = Object.keys(CHURCHES) as ChurchGroup[];
