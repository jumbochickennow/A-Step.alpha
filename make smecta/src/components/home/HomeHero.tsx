import { useEffect, useState, type PointerEvent } from 'react';
import { ArrowUpRight, BadgeCheck, CalendarCheck, MapPin, Route, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { localizedPath, useLocale } from '../../hooks/useLocale';
import { track } from '../../services/analytics';
import { buttonStyles } from '../common/Button';
import { FEATURE_FOLDERS } from './feature-folders';
import { FeatureFolder } from './FeatureFolder';
import { KineticTrustRow } from './KineticTrustRow';
import '../../styles/home-hero.css';

const INTRO_KEY = 'astep:home-intro';
// Each loop group shows the four folders twice so one group is wider than a 2560px screen.
const GROUP = [...FEATURE_FOLDERS, ...FEATURE_FOLDERS];

/** The entrance plays on the first Home render of a tab only. Read during render, write after commit (StrictMode-safe). */
function useIntroOncePerVisit() {
  const [play] = useState(() => {
    try { return sessionStorage.getItem(INTRO_KEY) !== '1'; } catch { return false; }
  });
  useEffect(() => {
    try { sessionStorage.setItem(INTRO_KEY, '1'); } catch { /* storage disabled: the intro simply never plays */ }
  }, []);
  return play;
}

function FolderLoop() {
  const { t } = useTranslation();
  const [touching, setTouching] = useState(false);
  const press = (event: PointerEvent) => { if (event.pointerType !== 'mouse') setTouching(true); };
  const release = () => setTouching(false);
  const group = (copy: boolean) => (
    // Copies stay clickable for mouse and touch (no inert): only assistive tech and Tab skip them.
    <ul className="hero-loop__group" aria-hidden={copy || undefined}>
      {GROUP.map((folder, i) => {
        const duplicate = copy || i >= FEATURE_FOLDERS.length;
        return (
          <li key={`${folder.type}-${i}`} aria-hidden={(duplicate && !copy) || undefined} data-copy={duplicate || undefined}>
            <FeatureFolder folder={folder} copy={duplicate} />
          </li>
        );
      })}
    </ul>
  );
  return (
    <div
      className="hero-loop"
      role="region"
      aria-label={t('home.hero.folders.regionLabel')}
      data-touching={touching || undefined}
      onPointerDown={press}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={release}
    >
      <div className="hero-loop__track">{group(false)}{group(true)}</div>
    </div>
  );
}

export function HomeHero() {
  const { t } = useTranslation();
  const { locale } = useLocale();
  const intro = useIntroOncePerVisit();
  const trust = [
    [BadgeCheck, t('home.hero.trust.certified')],
    [Route, t('home.hero.trust.tracking')],
    [MapPin, t('home.hero.trust.destinations')],
    [CalendarCheck, t('home.hero.trust.flexible')],
  ] as const;

  return (
    <section className={`home-hero${intro ? ' home-hero--intro' : ''}`} aria-labelledby="home-hero-title">
      {/* Shared folder geometry and grain, referenced by every FeatureFolder through <use>. */}
      <svg className="hero-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <pattern id="hero-grain" patternUnits="userSpaceOnUse" width="128" height="128">
            <image href="/assets/folders/grain-128.webp" width="128" height="128" />
          </pattern>
          <linearGradient id="hero-sheen" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".12" />
            <stop offset=".35" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity=".12" />
          </linearGradient>
          <path id="hero-folder-back" d="M0 34Q0 22 12 22L176 22C188 22 188 0 202 0L288 0Q300 0 300 12L300 228Q300 240 288 240L12 240Q0 240 0 228Z" />
          <path id="hero-folder-front" d="M0 60Q0 48 12 48L108 48C122 48 122 66 138 66L288 66Q300 66 300 78L300 228Q300 240 288 240L12 240Q0 240 0 228Z" />
        </defs>
      </svg>
      <picture className="home-hero__sky">
        <source type="image/avif" srcSet="/assets/hero/sky-dusk-960.avif 960w, /assets/hero/sky-dusk-1536.avif 1536w" sizes="100vw" />
        <img
          src="/assets/hero/sky-dusk-1536.webp"
          srcSet="/assets/hero/sky-dusk-960.webp 960w, /assets/hero/sky-dusk-1536.webp 1536w"
          sizes="100vw"
          width="1536"
          height="1024"
          alt=""
          decoding="async"
          {...{ fetchpriority: 'high' }}
        />
      </picture>
      <div className="home-hero__fade" aria-hidden="true" />

      <div className="home-hero__content">
        <p className="home-hero__eyebrow"><ShieldCheck size={14} aria-hidden="true" />{t('home.hero.eyebrow')}</p>
        <h1 id="home-hero-title" className="home-hero__title">
          <span className="hero-line">{t('home.hero.titleLine1')}</span>{' '}
          <span className="hero-line">{t('home.hero.titleLine2')}</span>{' '}
          <span className="hero-line hero-line--fade">{t('home.hero.titleLine3')}</span>
        </h1>
      </div>

      <FolderLoop />

      <div className="home-hero__content">
        <p className="home-hero__subline">{t('home.hero.subline')}</p>
        <div className="home-hero__ctas">
          <Link
            to={localizedPath('/consultation', locale)}
            onClick={() => track('hero_consultation_click', { locale })}
            className={buttonStyles('coral', 'min-h-[52px] gap-3 pe-2 ps-6 text-base', 'lg')}
          >
            {t('home.hero.primary')}
            <span className="grid size-9 place-items-center rounded-full bg-white text-brand-coral-btn" aria-hidden="true">
              <ArrowUpRight size={18} strokeWidth={2.5} className="rtl:-scale-x-100" />
            </span>
          </Link>
          <Link
            to={localizedPath('/guides', locale)}
            onClick={() => track('hero_guides_click', { locale })}
            className={buttonStyles('light', 'min-h-[52px] px-7 text-base', 'lg')}
          >
            {t('home.hero.secondary')}
          </Link>
        </div>
        <KineticTrustRow items={trust} />
      </div>
    </section>
  );
}
