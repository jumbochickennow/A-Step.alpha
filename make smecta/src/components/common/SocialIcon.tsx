import { Facebook, Instagram } from 'lucide-react';
import type { SocialPlatform } from '../../lib/constants';

/** Monochrome TikTok mark drawn in lucide's 24px stroke style, so it sits evenly beside the lucide icons. */
function TikTok({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d="M9 12a4 4 0 1 0 4 4V3c.6 2.6 2.4 4.4 5 5" />
    </svg>
  );
}

export function SocialIcon({ id, size = 18 }: { id: SocialPlatform; size?: number }) {
  if (id === 'instagram') return <Instagram size={size} aria-hidden="true" />;
  if (id === 'facebook') return <Facebook size={size} aria-hidden="true" />;
  return <TikTok size={size} />;
}
