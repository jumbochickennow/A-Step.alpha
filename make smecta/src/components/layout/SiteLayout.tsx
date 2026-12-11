import { Suspense, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, useLocation } from 'react-router-dom';
import { useLocale } from '../../hooks/useLocale';
import { isLightRoute } from '../../lib/routes';
import { PageLoadingFallback } from '../common/States';
import { Footer } from './Footer';
import { FloatingWhatsApp } from './FloatingWhatsApp';
import { Navbar } from './Navbar';

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);
  return null;
}

export function SiteLayout() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const hideFloatingContact = /\/(consultation|resources)\/?$/.test(pathname);
  const lightRoute = isLightRoute(pathname);
  const loadingShape = /\/contact\/?$/.test(pathname) ? 'form' : /\/(guides|opportunities|resources)\/?$/.test(pathname) ? 'cards' : 'content';
  useLocale();
  return (
    <>
      <a href="#main-content" className="fixed start-4 top-3 z-[100] -translate-y-20 rounded-md bg-white px-4 py-3 font-semibold text-bg transition-transform focus:translate-y-0">
        {t('common.skip')}
      </a>
      <ScrollToTop />
      <Navbar />
      <main id="main-content">
        <Suspense fallback={<PageLoadingFallback tone={lightRoute ? 'light' : 'dark'} shape={loadingShape} />}>
          <Outlet />
        </Suspense>
      </main>
      {!hideFloatingContact && <FloatingWhatsApp />}
      <Footer />
    </>
  );
}
