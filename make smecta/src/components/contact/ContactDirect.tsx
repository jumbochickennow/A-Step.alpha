import { Mail, MessageCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLocale } from '../../hooks/useLocale';
import { CONTACT_EMAIL, SOCIAL_LABELS, SOCIAL_LINKS, WHATSAPP_DISPLAY, generateWhatsAppMessage, whatsappHref } from '../../lib/constants';
import { track } from '../../services/analytics';
import { SocialIcon } from '../common/SocialIcon';

const ring = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2';
const lift = 'transition-transform duration-200 motion-safe:hover:-translate-y-0.5';
const iconButton = `inline-grid size-11 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 hover:border-blue-600 hover:text-blue-700 ${lift} ${ring}`;

/** "Reach us directly": WhatsApp card plus social and email buttons, above the contact form. */
export function ContactDirect() {
  const { t } = useTranslation();
  const { locale } = useLocale();
  const href = whatsappHref(generateWhatsAppMessage({ type: 'general', locale }));

  return (
    <section aria-labelledby="contact-direct-title" className="mx-auto mt-10 max-w-[640px] text-start">
      <h2 id="contact-direct-title" className="text-lg font-bold text-slate-950">{t('contact.direct.title')}</h2>
      <p className="mt-1 text-sm leading-relaxed text-slate-600">{t('contact.direct.subtitle')}</p>
      <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-center">
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('whatsapp_click', { source: 'contact_hub' })}
          className={`flex flex-1 flex-wrap items-center gap-x-4 gap-y-3 rounded-lg bg-[#f7f7f7] p-4 shadow-[0_8px_20px_rgb(15_23_42/0.08)] ${lift} ${ring}`}
        >
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-blue-600 text-white" aria-hidden="true">
            <MessageCircle size={20} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold text-slate-950">WhatsApp</span>
            <span className="block text-sm text-slate-600"><bdi dir="ltr">{WHATSAPP_DISPLAY}</bdi></span>
          </span>
          <span className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-blue-600 px-5 text-sm font-semibold text-white sm:w-auto">
            {t('contact.direct.whatsappCta')}
          </span>
        </a>
        <ul className="flex items-center gap-3" aria-label={t('contact.direct.title')}>
          {SOCIAL_LINKS.map(({ id, href: url }) => (
            <li key={id}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('contact.direct.socialAria', { platform: SOCIAL_LABELS[id] })}
                onClick={() => track('social_click', { platform: id, source: 'contact' })}
                className={iconButton}
              >
                <SocialIcon id={id} />
              </a>
            </li>
          ))}
          <li>
            <a href={`mailto:${CONTACT_EMAIL}`} aria-label={t('contact.direct.email')} className={iconButton}>
              <Mail size={18} aria-hidden="true" />
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
