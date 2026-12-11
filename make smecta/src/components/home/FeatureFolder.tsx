import { ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { localizedPath, useLocale } from '../../hooks/useLocale';
import { preloadPublicRoute } from '../../lib/public-route-loaders';
import { track } from '../../services/analytics';
import type { FeatureFolderData } from './feature-folders';

/**
 * One hero folder; the whole folder is a single link. Shapes come from the shared
 * `#hero-folder-back` / `#hero-folder-front` paths and `#hero-grain` pattern rendered once in HomeHero.
 * `copy` marks loop duplicates: out of the Tab order (the caller hides them from assistive tech) but still clickable.
 */
export function FeatureFolder({ folder, copy = false }: { folder: FeatureFolderData; copy?: boolean }) {
  const { t } = useTranslation();
  const { locale } = useLocale();
  const { type, route, index, Emblem } = folder;
  const title = t(`home.hero.folders.${type}.title`);
  const meta = t(`home.hero.folders.${type}.meta`);
  return (
    <Link
      to={localizedPath(route, locale)}
      className="folder"
      data-type={type}
      aria-label={t('home.hero.folders.aria', { title, meta })}
      tabIndex={copy ? -1 : undefined}
      onMouseEnter={() => preloadPublicRoute(route)}
      onFocus={() => preloadPublicRoute(route)}
      onClick={() => track('hero_folder_click', { feature: type, locale, copy: String(copy) })}
    >
      <span className="folder__back">
        <svg viewBox="0 0 300 240" aria-hidden="true" focusable="false">
          <use className="folder__tone" href="#hero-folder-back" />
          <use className="folder__grain" href="#hero-folder-back" />
        </svg>
      </span>
      <img className="folder__tab-logo" src="/assets/logo/logo-white.webp" width="640" height="216" alt="" decoding="async" />
      <span className="folder__sheet" aria-hidden="true">
        <span>{t('home.hero.folders.open')}<ArrowUpRight size={14} strokeWidth={2.5} className="rtl:-scale-x-100" /></span>
      </span>
      <span className="folder__front">
        <svg viewBox="0 0 300 240" aria-hidden="true" focusable="false">
          <use className="folder__tone" href="#hero-folder-front" />
          <use className="folder__sheen" href="#hero-folder-front" />
          <use className="folder__grain" href="#hero-folder-front" />
        </svg>
        <bdi dir="ltr" className="folder__index">№ {index}</bdi>
        <span className="folder__emblem"><Emblem /></span>
        <span className="folder__label"><b>{title}</b><small>{meta}</small></span>
      </span>
    </Link>
  );
}
