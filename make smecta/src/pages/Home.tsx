import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { FaqList } from '../components/common/FaqList';
import { Seo } from '../components/common/Seo';
import { ConsultationBand, ServicesSection, StorySection } from '../components/home/HomeSections';
import { HomeHero } from '../components/home/HomeHero';
import { localizedPath, useLocale } from '../hooks/useLocale';
import { SOCIAL_LINKS, WHATSAPP_NUMBER } from '../lib/constants';

export function Home() {
  const { t } = useTranslation();
  const { locale } = useLocale();
  useEffect(() => {
    if (window.location.hash === '#about') {
      document.getElementById('about')?.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }, []);
  const organizationLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'A-Step Immigration Space',
    url: import.meta.env.VITE_SITE_URL || 'https://astepimmigration.space',
    telephone: WHATSAPP_NUMBER,
    sameAs: SOCIAL_LINKS.map((link) => link.href),
  };

  return (
    <>
      <Seo title={t('home.metaTitle')} description={t('home.metaDescription')} jsonLd={organizationLd} />
      <HomeHero />
      <ServicesSection />
      <StorySection />
      <ConsultationBand />

      <section id="faq" className="py-20 md:py-28">
        <div className="container-shell grid gap-12 lg:grid-cols-[0.65fr_1.35fr]">
          <div>
            <h2 className="max-w-[14ch] text-3xl font-bold leading-tight md:text-4xl">{t('home.faq.title')}</h2>
            <p className="mt-4 text-sm text-ink-muted">{t('home.faq.prompt')} <Link to={localizedPath('/contact', locale)} className="relative font-semibold text-brand-blue-text before:absolute before:-inset-y-3.5 before:inset-x-0 before:content-['']">{t('home.faq.contact')}</Link></p>
          </div>
          <FaqList design />
        </div>
      </section>
    </>
  );
}
