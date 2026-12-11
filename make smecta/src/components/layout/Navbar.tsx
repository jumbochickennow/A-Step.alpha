import { Menu } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, useLocation } from 'react-router-dom';
import { localizedPath, useLocale } from '../../hooks/useLocale';
import { cn } from '../../lib/utils';
import { preloadPublicRoute, type PreloadablePublicRoute } from '../../lib/public-route-loaders';
import { isHomeRoute, isLightRoute } from '../../lib/routes';
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger, useEscapeToClose } from '../ui/Dialog';
import { Brand } from './Brand';
import { LanguageSwitcher } from './LanguageSwitcher';
import '../../styles/navbar.css';

type NavItem = readonly [labelKey: string, path: PreloadablePublicRoute];

const NAV = {
  opportunities: ['nav.opportunities', '/opportunities'],
  guides: ['nav.guides', '/guides'],
  contact: ['nav.contact', '/contact'],
  resources: ['nav.resources', '/resources'],
  consultation: ['nav.prices', '/consultation'],
} as const satisfies Record<string, NavItem>;

// The drawer lists every page; the desktop pill drops Contact (still in the drawer and footer) and uses the short Guides label.
const drawerLinks: readonly NavItem[] = [NAV.opportunities, NAV.guides, NAV.contact, NAV.resources, NAV.consultation];
const desktopLinks: readonly NavItem[] = [['nav.guidesShort', NAV.guides[1]], NAV.opportunities, NAV.resources, NAV.consultation];

/** glass = Home over the sky; dark = other dark pages; solid = light pages, and every page once scrolled. */
type NavSurface = 'glass' | 'dark' | 'solid';

function DesktopLinks() {
  const { t } = useTranslation();
  const { locale } = useLocale();
  return (
    <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
      {desktopLinks.map(([key, path]) => (
        <NavLink
          key={path}
          to={localizedPath(path, locale)}
          onMouseEnter={() => preloadPublicRoute(path)}
          onFocus={() => preloadPublicRoute(path)}
          className={({ isActive }: { isActive: boolean }) => cn(
            'navbar-link relative py-3 text-[15px] font-medium after:absolute after:inset-x-0 after:bottom-1 after:h-0.5 after:origin-center after:scale-x-0 after:bg-brand-coral after:transition-transform hover:after:scale-x-100 focus-visible:after:scale-x-100',
            isActive && 'after:scale-x-100',
          )}
        >
          {t(key)}
        </NavLink>
      ))}
    </nav>
  );
}

function MobileMenu() {
  const { t } = useTranslation();
  const { locale } = useLocale();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);

  // Explicit Escape dismissal (complements Radix's built-in handling).
  useEscapeToClose(open, () => setOpen(false));
  // Release the lock whenever a route navigation happens.
  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          className="navbar-menu-trigger grid min-h-11 min-w-11 shrink-0 place-items-center rounded-full bg-white text-[var(--navy-800)] lg:hidden"
          aria-label={t('nav.menuOpen')}
          aria-expanded={open}
          aria-haspopup="dialog"
        >
          <Menu size={20} aria-hidden="true" />
        </button>
      </DialogTrigger>
      {/* Drawer slides from the logical end; the Radix overlay behind it dismisses on tap-outside. */}
      <DialogContent overlayClassName="navbar-overlay backdrop-blur-none" className="navbar-drawer start-auto end-0 top-0 h-dvh max-h-none w-[min(88vw,360px)] max-w-none translate-x-0 translate-y-0 overflow-y-auto overscroll-contain rounded-none border-y-0 border-e-0 p-6 rtl:translate-x-0">
        <DialogTitle className="sr-only">{t('nav.menuOpen')}</DialogTitle>
        <nav className="mt-14 flex flex-col" aria-label="Mobile">
          {drawerLinks.map(([key, path]) => (
            <DialogClose asChild key={path}>
              <NavLink to={localizedPath(path, locale)} onMouseEnter={() => preloadPublicRoute(path)} onFocus={() => preloadPublicRoute(path)} className="navbar-link flex min-h-11 items-center border-b border-brand-blue/10 px-4 py-3 text-lg font-semibold">
                {t(key)}
              </NavLink>
            </DialogClose>
          ))}
        </nav>
        {/* Generous, one-handed language switching inside the drawer. */}
        <div className="mt-10 flex min-h-11 items-center">
          <LanguageSwitcher />
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function Navbar() {
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const scrolledRef = useRef(false);

  useEffect(() => {
    let resumeFrame = 0;
    // Only touch React state when the boolean actually flips — scroll fires every frame.
    const sync = () => {
      const next = window.scrollY > 12;
      if (next === scrolledRef.current) return;
      scrolledRef.current = next;
      setScrolled(next);
    };
    const resume = () => {
      if (document.visibilityState === 'visible') {
        sync();
        if (resumeFrame) window.cancelAnimationFrame(resumeFrame);
        resumeFrame = window.requestAnimationFrame(() => { resumeFrame = 0; sync(); });
      }
    };
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('pageshow', resume);
    document.addEventListener('visibilitychange', resume);
    return () => {
      if (resumeFrame) window.cancelAnimationFrame(resumeFrame);
      window.removeEventListener('scroll', sync);
      window.removeEventListener('pageshow', resume);
      document.removeEventListener('visibilitychange', resume);
    };
  }, []);

  const surface: NavSurface = scrolled || isLightRoute(pathname) ? 'solid' : isHomeRoute(pathname) ? 'glass' : 'dark';

  return (
    <header className="astep-navbar fixed inset-x-0 top-0 z-40 h-20" data-surface={surface}>
      <div className="navbar-pill flex min-w-0 items-center justify-between gap-1 xs:gap-2 lg:gap-8">
        <Brand tone="surface" />
        <DesktopLinks />
        <div className="flex min-w-0 items-center gap-1 xs:gap-2">
          <LanguageSwitcher />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
