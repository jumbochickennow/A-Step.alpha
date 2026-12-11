import { Link } from 'react-router-dom';
import { useLocale, localizedPath } from '../../hooks/useLocale';

const LOGO = { width: 640, height: 216, alt: 'A-Step Immigration Space' } as const;
const SIZE = 'aspect-[640/216] h-auto w-[92px] object-contain xs:w-[116px] sm:w-[132px]';

/**
 * `tone="light"` (footer) loads the white logo lazily. `tone="surface"` (navbar) stacks
 * both logos, eagerly loaded, and navbar.css cross-fades them per `data-surface`.
 */
export function Brand({ tone = 'blue' }: { tone?: 'blue' | 'light' | 'surface' }) {
  const { locale } = useLocale();
  return (
    <Link to={localizedPath('/', locale)} aria-label={LOGO.alt} className="inline-flex min-h-11 items-center">
      {tone === 'surface' ? (
        <span className="brand-swap grid">
          <img src="/assets/logo/logo-white.webp" {...LOGO} loading="eager" decoding="async" className={`brand-logo brand-logo--white col-start-1 row-start-1 ${SIZE}`} />
          <img src="/assets/logo/logo-blue.webp" {...LOGO} alt="" loading="eager" decoding="async" className={`brand-logo brand-logo--blue col-start-1 row-start-1 ${SIZE}`} />
        </span>
      ) : (
        <img
          src={tone === 'light' ? '/assets/logo/logo-white.webp' : '/assets/logo/logo-blue.webp'}
          {...LOGO}
          loading={tone === 'light' ? 'lazy' : 'eager'}
          decoding="async"
          className={SIZE}
        />
      )}
    </Link>
  );
}
