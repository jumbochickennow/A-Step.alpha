import type { Locale } from '../types/content';

export const LOCALES: Locale[] = ['en', 'fr', 'ar'];
export const COUNTRIES = ['France', 'Italy', 'Canada', 'China', 'Germany', 'Poland', 'Europe'] as const;
export const TOPICS = ['Scholarships', 'Universities', 'Visas', 'Cabin Crew'] as const;
/** "Target country" options in the guide download dialog. Separate from the filter chips: Gulf is a Cabin Crew destination. */
export const LEAD_TARGET_COUNTRIES = ['France', 'Italy', 'Canada', 'China', 'Germany', 'Poland', 'Europe', 'Gulf', 'Other'] as const;
export const CATEGORIES = [...COUNTRIES, ...TOPICS] as const;

export const SUPPORTED_LOCALES: readonly Locale[] = ['ar', 'en', 'fr'] as const;
export const WHATSAPP_MESSAGES: Record<Locale, string> = {
  en: 'Hello, I am interested in booking a consultation with A-Step.',
  fr: 'Bonjour, je souhaite réserver une consultation avec A-Step.',
  ar: 'مرحبًا، أرغب في حجز استشارة مع A-Step.',
};

// Pre-filled WhatsApp intake message for consultation-package requests.
export const PRICING_WHATSAPP_MESSAGES: Record<Locale, string> = {
  en: 'Hello A-Step, I would like to know more about your consultation packages',
  fr: 'Bonjour A-Step, je souhaite en savoir plus sur vos formules de consultation',
  ar: 'مرحبًا A-Step، أود معرفة المزيد عن باقات الاستشارة لديكم',
};

export const localeNames: Record<Locale, string> = {
  en: 'EN',
  fr: 'FR',
  ar: 'AR',
};

const categoryKeys: Record<string, string> = {
  France: 'france', Italy: 'italy', Canada: 'canada', China: 'china', Germany: 'germany', Poland: 'poland', Europe: 'europe',
  Scholarships: 'scholarships', Universities: 'universities', Visas: 'visas', 'Cabin Crew': 'cabinCrew',
  applications: 'applications', careers: 'careers', scholarships: 'scholarships', universities: 'universities', visas: 'visas',
  // Lowercase `guide.country` values (D1 column) share the country labels above.
  france: 'france', italy: 'italy', canada: 'canada', china: 'china', germany: 'germany', poland: 'poland', europe: 'europe',
};

export function categoryLabel(category: string, translate: (key: string) => string) {
  return categoryKeys[category] ? translate(`categories.${categoryKeys[category]}`) : category;
}

/** Chip value (as in `CATEGORIES`) for a lowercase `guide.country`, or null when unknown. */
export function countryChipValue(country: string | null | undefined): (typeof COUNTRIES)[number] | null {
  return COUNTRIES.find((item) => item.toLowerCase() === country?.trim().toLowerCase()) ?? null;
}

/** A-Step WhatsApp number: E.164 for links and schema.org, spaced for display (wrap in <bdi dir="ltr">). */
export const WHATSAPP_NUMBER = '+213561426478';
export const WHATSAPP_DISPLAY = '+213 561 42 64 78';
export const CONTACT_EMAIL = 'contact@astepimmigration.space';

export type SocialPlatform = 'instagram' | 'tiktok' | 'facebook';
export interface SocialLink { id: SocialPlatform; href: string }
/**
 * Official A-Step profiles, the single source for the footer, the contact page and schema.org sameAs.
 * Only confirmed https URLs without tracking parameters; a platform with no URL is left out and renders nothing.
 */
export const SOCIAL_LINKS: readonly SocialLink[] = [
  { id: 'instagram', href: 'https://www.instagram.com/astep.immigration/' },
  { id: 'tiktok', href: 'https://www.tiktok.com/@astep.immigration' },
  // The trailing number is the Facebook page ID, not a tracking parameter.
  { id: 'facebook', href: 'https://www.facebook.com/people/A-Step-Immigration-Space/61597173355830/' },
];
export const SOCIAL_LABELS: Record<SocialPlatform, string> = { instagram: 'Instagram', tiktok: 'TikTok', facebook: 'Facebook' };

/**
 * Builds an encoded https://wa.me deep link for the configured A-Step number,
 * falling back to the default number when the env value is missing/malformed.
 */
export function whatsappHref(message: string): string {
  const digits = import.meta.env.VITE_WHATSAPP_NUMBER?.replace(/\D/g, '') ?? '';
  const number = digits.length >= 8 ? digits : WHATSAPP_NUMBER.slice(1);
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/* ------------------------------------------------------------------ */
/* Contextual WhatsApp conversion templates (Task 4.1)                 */
/* ------------------------------------------------------------------ */

export type WhatsAppInquiryType =
  | 'general'
  | 'guide'
  | 'opportunity'
  | 'campus_france'
  | 'germany'
  | 'italy'
  | 'spain'
  | 'canada'
  | 'china'
  | 'cabin_crew';

export interface WhatsAppHrefOptions {
  type?: WhatsAppInquiryType;
  title?: string;
  locale?: Locale;
}

/** Pre-filled, locale-aware inquiry templates per destination/service. */
const WHATSAPP_TEMPLATES: Record<Locale, Record<WhatsAppInquiryType, (title: string) => string>> = {
  fr: {
    general: () => 'Bonjour A-Step, je souhaite avoir plus d’informations sur vos services d’accompagnement.',
    guide: (title: string) => `Bonjour A-Step, je souhaite obtenir des informations concernant le guide : ${title}`,
    opportunity: (title: string) => `Bonjour A-Step, je suis intéressé(e) par cette opportunité : ${title}`,
    campus_france: () => 'Bonjour A-Step, je souhaite être accompagné pour la procédure Campus France.',
    germany: () => 'Bonjour A-Step, je m’intéresse aux études en Allemagne et à la recherche d’admission.',
    italy: () => 'Bonjour A-Step, je souhaite postuler aux bourses et universités en Italie.',
    spain: () => 'Bonjour A-Step, je souhaite des conseils pour mes études en Espagne.',
    canada: () => 'Bonjour A-Step, je souhaite des renseignements sur le permis d’études pour le Canada.',
    china: () => 'Bonjour A-Step, je souhaite des détails sur les bourses et universités en Chine.',
    cabin_crew: () => 'Bonjour A-Step, je souhaite des informations sur le mentorat Cabin Crew (Hôtesse de l’air / Steward).',
  },
  en: {
    general: () => 'Hello A-Step, I would like to get more information about your consulting services.',
    guide: (title: string) => `Hello A-Step, I would like to inquire about the guide: ${title}`,
    opportunity: (title: string) => `Hello A-Step, I am interested in this opportunity: ${title}`,
    campus_france: () => 'Hello A-Step, I would like guidance for the Campus France procedure.',
    germany: () => 'Hello A-Step, I am interested in studying in Germany.',
    italy: () => 'Hello A-Step, I want to apply for scholarships and universities in Italy.',
    spain: () => 'Hello A-Step, I would like guidance on studying in Spain.',
    canada: () => 'Hello A-Step, I would like information regarding the Canadian student visa process.',
    china: () => 'Hello A-Step, I would like details about scholarships and universities in China.',
    cabin_crew: () => 'Hello A-Step, I would like information regarding Cabin Crew mentorship.',
  },
  ar: {
    general: () => 'مرحباً A-Step، أود الحصول على مزيد من المعلومات حول خدمات التوجيه والمرافقة.',
    guide: (title: string) => `مرحباً A-Step، أود الاستفسار بخصوص الدليل: ${title}`,
    opportunity: (title: string) => `مرحباً A-Step، أنا مهتم بهذه الفرصة: ${title}`,
    campus_france: () => 'مرحباً A-Step، أود المرافقة في إجراءات كامبوس فرانس (Campus France).',
    germany: () => 'مرحباً A-Step، أنا مهتم بالدراسة في ألمانيا والتسجيل الجامعي.',
    italy: () => 'مرحباً A-Step، أود التقديم على المنح والجامعات في إيطاليا.',
    spain: () => 'مرحباً A-Step، أود الحصول على استشارة للدراسة في إسبانيا.',
    canada: () => 'مرحباً A-Step، أود الاستفسار حول تأشيرة الدراسة في كندا.',
    china: () => 'مرحباً A-Step، أود معرفة تفاصيل المنح والجامعات في الصين.',
    cabin_crew: () => 'مرحباً A-Step، أود الاستفسار حول تدريب وإعداد طاقم الضيافة الجوية (Cabin Crew).',
  },
};

/**
 * Builds the contextual pre-filled WhatsApp inquiry text for the active locale,
 * target service/destination and (optionally) the item title.
 */
export function generateWhatsAppMessage(options: WhatsAppHrefOptions = {}): string {
  const { type = 'general', title = '', locale = 'fr' } = options;
  const localeTemplates = WHATSAPP_TEMPLATES[locale] ?? WHATSAPP_TEMPLATES.fr;
  const template = localeTemplates[type] ?? localeTemplates.general;
  const trimmedTitle = title.trim();
  return template(trimmedTitle);
}

/** Convenience wrapper: contextual message → encoded wa.me deep link. */
export function whatsappHrefFor(options: WhatsAppHrefOptions = {}): string {
  return whatsappHref(generateWhatsAppMessage(options));
}
