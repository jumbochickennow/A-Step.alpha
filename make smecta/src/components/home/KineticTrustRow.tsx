import type { LucideIcon } from 'lucide-react';

type KineticTrustItem = readonly [LucideIcon, string];

type KineticTrustRowProps = {
  items: readonly KineticTrustItem[];
};

/**
 * Hero trust badges: blue icon, white label, thin dividers between items on wide screens;
 * an equal 2×2 grid with start-aligned labels on phones (mirrors in RTL). The staggered
 * entrance belongs to the hero intro (`.home-hero--intro .kinetic-trust-item` in home-hero.css),
 * so without it nothing is hidden.
 */
export function KineticTrustRow({ items }: KineticTrustRowProps) {
  return (
    <ul className="mx-auto grid w-full max-w-sm list-none grid-cols-2 gap-x-6 gap-y-4 p-0 md:max-w-4xl md:grid-cols-4 lg:max-w-5xl md:gap-y-0">
      {items.map(([Icon, label]) => (
        <li
          key={label}
          className="kinetic-trust-item flex min-w-0 items-center gap-2.5 text-start text-[13px] font-medium text-white md:justify-center md:px-4 md:text-sm lg:whitespace-nowrap md:[&:not(:first-child)]:border-s md:[&:not(:first-child)]:border-white/30"
        >
          <Icon size={16} aria-hidden="true" className="shrink-0 text-brand-blue-text" />
          <span className="min-w-0 leading-snug [text-wrap:balance]">{label}</span>
        </li>
      ))}
    </ul>
  );
}
