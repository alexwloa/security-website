// "Name" is a placeholder for the company name. Facts about the team come from their flyer.
export const BRAND = 'Name';

export const asset = path => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;

// Every operative holds this qualification.
export const QUALIFICATION = 'Executive Close Protection Level 3';

// English is the main language and lives at the root.
export const routes = {
  en: { home: asset(''), service: asset('services/'), team: asset('team/'), contact: asset('contact/'), imprint: asset('legal-notice/'), privacy: asset('privacy/') },
  de: { home: asset('de/'), service: asset('de/leistungen/'), team: asset('de/team/'), contact: asset('de/kontakt/'), imprint: asset('de/impressum/'), privacy: asset('de/datenschutz/') },
};

export const otherLang = lang => (lang === 'de' ? 'en' : 'de');
