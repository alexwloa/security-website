// "Name" is a placeholder for the company name. Facts about the team come from their flyer.
export const BRAND = 'Name';

export const asset = path => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;

export const routes = {
  de: { home: asset(''), service: asset('leistungen/'), team: asset('team/'), contact: asset('kontakt/'), imprint: asset('impressum/'), privacy: asset('datenschutz/') },
  en: { home: asset('en/'), service: asset('en/services/'), team: asset('en/team/'), contact: asset('en/contact/'), imprint: asset('en/legal-notice/'), privacy: asset('en/privacy/') },
};

export const ui = {
  de: {
    title: 'Personenschutz',
    slogan: ['Sicher an', 'Ihrer Seite.'],
    motto: 'Nah dran. Nie im Weg.',
    statement: 'Ein diszipliniertes und anpassungsfähiges Team mit militärischem Hintergrund, spezialisierter Sicherheitsausbildung und praktischer Einsatzerfahrung.',
    values: ['Professionalität', 'Diskretion', 'Situationsbewusstsein', 'Teamarbeit'],
    area: 'Einsätze in Großbritannien und international',
    offer: 'Personenschutz für Unternehmen und Privatpersonen',
    description: 'Personenschutz für Unternehmen und Privatpersonen.',
    services: 'Leistungen',
    team: 'Team',
    contact: 'Kontakt',
    more: 'Mehr erfahren',
    skip: 'Zum Inhalt springen',
    includes: 'Leistungsumfang',
    who: 'Ihr Team für diese Leistung',
    next: 'Weitere Leistung',
    stepsTitle: 'So läuft ein Auftrag ab',
    steps: [
      { title: 'Anfrage', text: 'Sie rufen an oder schreiben uns. Zeitraum, Ort und Anlass genügen für den Anfang.' },
      { title: 'Gespräch', text: 'Wir klären vertraulich, was Sie brauchen und wer aus dem Team dafür passt.' },
      { title: 'Vorbereitung', text: 'Wir prüfen Orte und Wege und stimmen den Ablauf mit Ihnen ab.' },
      { title: 'Einsatz', text: 'Wir sind zur vereinbarten Zeit vor Ort. Sie haben einen festen Ansprechpartner.' },
    ],
    teamTitle: 'Ihr Team für Personenschutz',
    teamIntro: 'Unser vierköpfiges Team vereint militärische Erfahrung und Ausbildung im Personenschutz. Sie beauftragen das gesamte Team oder auf Wunsch einzelne Einsatzkräfte.',
    contactTitle: 'Sprechen Sie mit uns',
    contactIntro: 'Nennen Sie uns Zeitraum, Ort und Anlass. Wir besprechen Ihren Bedarf persönlich und vertraulich.',
    wholeTeam: 'Gesamtes Team',
    form: {
      recipient: 'Anfrage an',
      name: 'Name',
      company: 'Unternehmen (optional)',
      email: 'E-Mail-Adresse',
      phone: 'Telefon (optional)',
      message: 'Ihre Nachricht',
      send: 'Nachricht senden',
      privacy: 'Wir verwenden Ihre Angaben nur, um Ihre Anfrage zu bearbeiten. Mehr dazu:',
      failed: 'Die Nachricht konnte nicht gesendet werden. Bitte rufen Sie uns an oder schreiben Sie uns eine E-Mail.',
      direct: 'Direkter Kontakt',
    },
    imprint: 'Impressum',
    privacy: 'Datenschutz',
  },
  en: {
    title: 'Close Protection',
    slogan: ['Safely at', 'your side.'],
    motto: 'Close by. Never in the way.',
    statement: 'A disciplined, adaptable team combining military backgrounds, specialist security training and practical operational experience.',
    values: ['Professionalism', 'Discretion', 'Situational awareness', 'Teamwork'],
    area: 'UK and international assignments',
    offer: 'Close protection for companies and private clients',
    description: 'A close protection team for companies and private clients.',
    services: 'Services',
    team: 'Team',
    contact: 'Contact',
    more: 'Learn more',
    skip: 'Skip to content',
    includes: 'Scope of service',
    who: 'Your team for this service',
    next: 'Further service',
    stepsTitle: 'How an assignment works',
    steps: [
      { title: 'Enquiry', text: 'You call or write to us. Dates, location and occasion are enough to start with.' },
      { title: 'Conversation', text: 'We discuss in confidence what you need and who from the team is the right fit.' },
      { title: 'Preparation', text: 'We check places and routes and agree the plan with you.' },
      { title: 'Assignment', text: 'We are on site at the agreed time. You have one fixed point of contact.' },
    ],
    teamTitle: 'Your close protection team',
    teamIntro: 'Our team of four combines military experience and close protection training. Engage the whole team or, on request, individual operatives.',
    contactTitle: 'Talk to us',
    contactIntro: 'Tell us the dates, location and occasion. We will discuss your requirements personally and in confidence.',
    wholeTeam: 'Whole team',
    form: {
      recipient: 'Enquiry for',
      name: 'Name',
      company: 'Company (optional)',
      email: 'Email address',
      phone: 'Phone (optional)',
      message: 'Your message',
      send: 'Send message',
      privacy: 'We only use your details to handle your enquiry. Find out more:',
      failed: 'Your message could not be sent. Please call us or send us an email.',
      direct: 'Direct contact',
    },
    imprint: 'Legal notice',
    privacy: 'Privacy',
  },
};

// Order defines each person's fixed position in the formation graphic.
export const people = [
  {
    id: 'calum',
    first: 'Calum',
    last: 'Mackay',
    phone: '+44 7745 914045',
    email: 'calummackay.RMPT@hotmail.com',
    de: {
      role: 'Teamleitung',
      line: 'Ehemals Royal Marines Commando',
      facts: ['43 Commando Fleet Protection Group', 'Militärischer Objektschutz und maritime Sicherheit', 'Erfahrung in privater Sicherheit und Einsatzleitung', 'SIA-Lizenz'],
    },
    en: {
      role: 'Team leader',
      line: 'Former Royal Marines Commando',
      facts: ['43 Commando Fleet Protection Group', 'Military force protection and maritime security', 'Private security and operational management experience', 'SIA licensed'],
    },
  },
  {
    id: 'craig',
    first: 'Craig',
    last: 'Breen',
    de: {
      role: 'Stellvertretung',
      line: 'Ehemals Royal Marines Commando',
      facts: ['Sechs Jahre Dienstzeit', 'Afghanistan-Veteran', 'Phoenix Close Protection, Lehrgangsbester', 'Notfallmedizin FREC 3'],
    },
    en: {
      role: 'Second in command',
      line: 'Former Royal Marines Commando',
      facts: ["Six years' service", 'Afghanistan veteran', 'Phoenix Close Protection training, top of course', 'FREC 3 emergency care'],
    },
  },
  {
    id: 'daniel',
    first: 'Daniel',
    last: 'Rückert',
    de: {
      role: 'Teammitglied',
      line: 'Ehemals Jägerbataillon 292',
      facts: ['KFOR-Einsatz der NATO im Kosovo', 'Ausbildung in Crowd and Riot Control', 'Ausbildung in Kampfmittelaufklärung', 'Deutsch und Englisch'],
    },
    en: {
      role: 'Team member',
      line: 'Former German Army infantry',
      facts: ['Jägerbataillon 292', 'NATO KFOR deployment in Kosovo', 'Crowd and Riot Control training', 'Explosive Ordnance Reconnaissance training', 'German and English'],
    },
  },
  {
    id: 'reece',
    first: 'Reece',
    last: 'Munro',
    de: {
      role: 'Teammitglied',
      line: 'Ausgebildeter Personenschützer',
      facts: ['QNUK Level 3 Close Protection', 'Erste Hilfe, auch für Kinder', 'Ausweich- und Fahrsicherheitstraining', 'Lkw-Führerschein (HGV Class 1)'],
    },
    en: {
      role: 'Team member',
      line: 'Trained close protection operative',
      facts: ['QNUK Level 3 Close Protection training', 'First Aid at Work and Paediatric First Aid', 'Evasive and advanced driving training', 'HGV Class 1 driver'],
    },
  },
];

// "who" links a service to people and names the qualification behind it.
export const services = [
  {
    id: 'protection',
    de: {
      slug: 'personenschutz',
      name: 'Personenschutz',
      line: 'Begleitung bei Terminen, im privaten Umfeld und auf Reisen',
      text: 'Wir schützen gefährdete und exponierte Personen im beruflichen und privaten Umfeld. Ob diskret im Hintergrund oder deutlich präsent, stimmen wir vorab mit Ihnen ab.',
      details: [
        { title: 'Im Beruf', text: 'Wir begleiten Sie zu Terminen, Verhandlungen und öffentlichen Auftritten. Vorher klären wir, wer Sie erwartet, wie Sie ankommen und wie Sie den Ort wieder verlassen.' },
        { title: 'Zu Hause und im Hotel', text: 'Wir achten auf Zugänge, Besucher und ungewöhnliche Vorgänge in Ihrer Umgebung. Ihre Familie und Ihre Mitarbeiter wissen, wer wir sind und an wen sie sich wenden können.' },
        { title: 'Auf Reisen', text: 'Wir sind von der Abreise bis zur Rückkehr dabei. Unterkunft, Fahrten und Termine stimmen wir vorab mit Ihnen oder Ihrem Büro ab.' },
      ],
      includes: ['Begleitung zu Terminen und auf Reisen', 'Schutz an Wohnsitz, Arbeitsplatz und Hotel', 'Abstimmung mit Ihren Mitarbeitern und Angehörigen'],
      who: { calum: 'Objektschutz bei den Royal Marines, SIA-Lizenz', craig: 'Close-Protection-Ausbildung als Lehrgangsbester', daniel: 'KFOR-Einsatz im Kosovo, Deutsch und Englisch', reece: 'QNUK Level 3 Close Protection' },
    },
    en: {
      slug: 'close-protection',
      name: 'Close protection',
      line: 'At work, in private and on the move',
      text: 'We accompany people who need protection without taking over their day. You decide how visible we are.',
      details: [
        { title: 'At work', text: 'We accompany you to meetings, negotiations and public appearances. Beforehand we clarify who is expecting you, how you arrive and how you leave.' },
        { title: 'At home and in hotels', text: 'We watch entrances, visitors and anything unusual around you. Your family and staff know who we are and whom to turn to.' },
        { title: 'On the move', text: 'We are with you from departure to return. Accommodation, journeys and appointments are agreed in advance with you or your office.' },
      ],
      includes: ['Escort to appointments and on trips', 'Protection at home, office and hotel', 'Coordination with the people around you'],
      who: { calum: 'Force protection with the Royal Marines, SIA licensed', craig: 'Close protection training, top of course', daniel: 'KFOR deployment in Kosovo, German and English', reece: 'QNUK Level 3 Close Protection' },
    },
  },
  {
    id: 'planning',
    de: {
      slug: 'planung',
      name: 'Planung und Risikoanalyse',
      line: 'Vorabprüfung von Orten, Strecken und Abläufen',
      text: 'Wirksamer Schutz beginnt mit der Vorbereitung. Wir bewerten die Gefährdungslage, prüfen Orte und Strecken und legen das Vorgehen für den Ernstfall fest.',
      details: [
        { title: 'Gefährdung einschätzen', text: 'Wir sprechen mit Ihnen über Anlass, Umfeld und bekannte Vorfälle. Daraus ergibt sich, welcher Schutz nötig ist und worauf Sie verzichten können.' },
        { title: 'Orte und Strecken prüfen', text: 'Wir sehen uns Eingänge, Ausgänge, Parkmöglichkeiten und Anfahrten an. Für wichtige Wege legen wir eine Alternative fest.' },
        { title: 'Für den Ernstfall planen', text: 'Wir legen fest, wer was tut, wohin wir ausweichen und wo die nächste medizinische Hilfe ist. Alle Beteiligten kennen den Ablauf, bevor es losgeht.' },
      ],
      includes: ['Bewertung der Gefährdungslage', 'Prüfung von Orten und Strecken', 'Ausweichrouten und Notfallplanung'],
      who: { calum: 'Erfahrung in der Einsatzleitung', daniel: 'Ausbildung in Kampfmittelaufklärung' },
    },
    en: {
      slug: 'planning',
      name: 'Planning and risk assessment',
      line: 'Places, routes and schedules checked in advance',
      text: 'Most of the work happens before you set off. We look at places and routes and decide what happens if something goes wrong.',
      details: [
        { title: 'Assessing the threat', text: 'We talk to you about the occasion, the surroundings and any known incidents. That shows which protection you need and what you can do without.' },
        { title: 'Checking places and routes', text: 'We look at entrances, exits, parking and approaches. For every important route we set an alternative.' },
        { title: 'Planning for an emergency', text: 'We decide who does what, where we move to and where the nearest medical help is. Everyone involved knows the plan before we start.' },
      ],
      includes: ['Threat assessment', 'Venue and route checks', 'Alternative routes and emergency plan'],
      who: { calum: 'Operational management experience', daniel: 'Explosive Ordnance Reconnaissance training' },
    },
  },
  {
    id: 'transport',
    de: {
      slug: 'transport',
      name: 'Sicherer Transport',
      line: 'Begleitete Fahrten von Tür zu Tür',
      text: 'Wir planen Ihre Fahrt, stellen auf Wunsch den Fahrer und begleiten Sie bis an Ihr Ziel.',
      details: [
        { title: 'Vor der Fahrt', text: 'Wir legen Strecke, Abfahrtszeit und Ausweichroute fest. Ob Ihr eigenes Fahrzeug oder ein Mietwagen genutzt wird, klären wir vorab mit Ihnen.' },
        { title: 'Ein- und Aussteigen', text: 'Beim Ein- und Aussteigen ist besondere Aufmerksamkeit gefragt. Wir prüfen die Umgebung, bevor Sie das Fahrzeug verlassen, und begleiten Sie bis zur Tür.' },
        { title: 'Unterwegs', text: 'Wir behalten Verkehr und Umgebung im Blick und passen die Strecke an, wenn sich die Lage ändert. Sie können in dieser Zeit arbeiten oder sich ausruhen.' },
      ],
      includes: ['Fahrer mit Fahrsicherheitstraining', 'Absicherung beim Ein- und Aussteigen', 'Transfers zu Flughafen, Hotel und Veranstaltungsort'],
      who: { reece: 'Ausweich- und Fahrsicherheitstraining', calum: 'Militärischer Objektschutz und maritime Sicherheit' },
    },
    en: {
      slug: 'transport',
      name: 'Secure transport',
      line: 'From pick-up to the front door',
      text: 'We plan the journey, drive or escort you, and stay until you have arrived.',
      details: [
        { title: 'Before the journey', text: 'We set the route, departure time and an alternative. Whether we use your own vehicle or a hire car is agreed with you beforehand.' },
        { title: 'Getting in and out', text: 'Getting in and out calls for particular attention. We check the surroundings before you leave the vehicle and walk you to the door.' },
        { title: 'On the road', text: 'We keep an eye on traffic and surroundings and change the route if the situation changes. You can use the time to work or rest.' },
      ],
      includes: ['Trained driver', 'Escort when getting in and out', 'Transfers to airport, hotel and venue'],
      who: { reece: 'Evasive and advanced driving training', calum: 'Military force protection and maritime security' },
    },
  },
  {
    id: 'events',
    de: {
      slug: 'veranstaltungen',
      name: 'Veranstaltungen',
      line: 'Personenschutz bei Konferenzen, Auftritten und Empfängen',
      text: 'Wir begleiten Gäste, Redner und Gastgeber bei öffentlichen und geschlossenen Veranstaltungen und stimmen Zugänge und Wege vorab mit dem Veranstalter ab.',
      details: [
        { title: 'Vor der Veranstaltung', text: 'Wir stimmen uns mit dem Veranstalter und dem Sicherheitsdienst vor Ort ab. Eingänge, Wege, Aufenthaltsräume und Ausgänge sehen wir uns vorher an.' },
        { title: 'Während der Veranstaltung', text: 'Wir bleiben in Ihrer Nähe, ohne Gespräche oder Auftritte zu stören. Gleichzeitig behalten wir Publikum und Zugänge im Blick.' },
        { title: 'An- und Abreise', text: 'Wir begleiten Sie vom Fahrzeug bis zu Ihrem Platz und wieder zurück. Bei großem Andrang nutzen wir einen vorher abgestimmten Weg.' },
      ],
      includes: ['Begleitung von Gästen und Rednern', 'Prüfung von Zugängen und Wegen', 'Erste Hilfe im Notfall'],
      who: { daniel: 'Ausbildung in Crowd and Riot Control', craig: 'Notfallmedizin FREC 3', reece: 'Erste Hilfe, auch für Kinder' },
    },
    en: {
      slug: 'events',
      name: 'Events and venues',
      line: 'Protection where many people come together',
      text: 'In a crowd, overview is everything. We keep routes clear, watch the entrances and stay with the person who matters.',
      details: [
        { title: 'Before the event', text: 'We coordinate with the organiser and on-site security. We look at entrances, routes, waiting rooms and exits in advance.' },
        { title: 'During the event', text: 'We stay close without disturbing conversations or appearances. At the same time we watch the audience and the entrances.' },
        { title: 'Arrival and departure', text: 'We escort you from the vehicle to your seat and back. If it gets crowded, we use a route agreed beforehand.' },
      ],
      includes: ['Escort for guests and speakers', 'Entrances and routes on site', 'First aid in an emergency'],
      who: { daniel: 'Crowd and Riot Control training', craig: 'FREC 3 emergency care', reece: 'First Aid at Work and Paediatric First Aid' },
    },
  },
  {
    id: 'support',
    de: {
      slug: 'verstaerkung',
      name: 'Verstärkung für Ihr Team',
      line: 'Sicherheitseinsätze und Teamunterstützung',
      text: 'Für Sicherheitsunternehmen und Firmen mit eigener Sicherheitsabteilung. Wir unterstützen Ihre Einsätze als gesamtes Team oder mit einzelnen Einsatzkräften.',
      details: [
        { title: 'Für Sicherheitsunternehmen', text: 'Wir ergänzen Ihr Team, wenn Ihnen für einen Auftrag Personal fehlt. Dabei arbeiten wir nach Ihren Vorgaben und in Ihrer Einsatzstruktur.' },
        { title: 'Für Firmen mit eigener Sicherheit', text: 'Wir unterstützen Ihre Sicherheitsabteilung bei Reisen, Veranstaltungen oder erhöhtem Schutzbedarf. Ihre Ansprechpartner behalten die Leitung.' },
        { title: 'Gesamtes Team oder einzelne Einsatzkräfte', text: 'Als eingespieltes Team bringen wir Leitung und Stellvertretung mit. Auf Wunsch beauftragen Sie auch nur eine oder zwei Personen.' },
      ],
      includes: ['Gesamtes Team für vollständige Aufträge', 'Einzelne Einsatzkräfte für laufende Einsätze', 'Einsätze in Großbritannien und international'],
      who: { calum: 'Erfahrung in privater Sicherheit und Einsatzleitung', craig: 'Sechs Jahre Royal Marines', daniel: 'Infanterie, Jägerbataillon 292', reece: 'QNUK Level 3 Close Protection' },
    },
    en: {
      slug: 'team-support',
      name: 'Support for your team',
      line: 'Security operations and team support',
      text: 'For security firms and companies with their own protection team. We fit into your operation, as a whole team or with single operatives.',
      details: [
        { title: 'For security firms', text: 'We add to your team when you are short of staff for a contract. We work to your instructions and within your structure.' },
        { title: 'For companies with their own security', text: 'We support your security department on trips, at events or when more protection is needed. Your own people stay in charge.' },
        { title: 'Whole team or single operatives', text: 'As a team we bring our own leader and second in command. On request you can also engage just one or two of us.' },
      ],
      includes: ['The whole team for complete contracts', 'Single operatives for ongoing assignments', 'UK and international assignments'],
      who: { calum: 'Private security and operational management experience', craig: 'Six years in the Royal Marines', daniel: 'German Army infantry, Jägerbataillon 292', reece: 'QNUK Level 3 Close Protection' },
    },
  },
  {
    id: 'discreet',
    de: {
      slug: 'diskreter-schutz',
      name: 'Diskreter Schutz',
      line: 'Unauffällig und auf Sie abgestimmt',
      text: 'Nicht jeder Schutz soll sichtbar sein. Wir halten uns im Hintergrund, passen uns Ihrem Tagesablauf an und bleiben dennoch in Ihrer Nähe.',
      details: [
        { title: 'Unauffällig im Auftreten', text: 'Kleidung und Verhalten passen wir dem Anlass an. Für Außenstehende sind wir nicht als Personenschutz zu erkennen, wenn Sie das wünschen.' },
        { title: 'Ihr Alltag bleibt Ihr Alltag', text: 'Wir richten uns nach Ihren Terminen und Gewohnheiten. Sie bestimmen, wie nah wir sind und wann Sie ungestört sein möchten.' },
        { title: 'Vertraulich', text: 'Wir geben keine Auskunft über Ihre Person, Ihre Termine oder Ihr Umfeld. Wer von unserem Einsatz erfährt, entscheiden Sie.' },
      ],
      includes: ['Unauffälliges Auftreten', 'Anpassung an Ihren Tagesablauf', 'Vertraulicher Umgang mit Ihren Angaben'],
      who: { calum: 'Erfahrung in privater Sicherheit und Einsatzleitung', craig: 'Close-Protection-Ausbildung als Lehrgangsbester', daniel: 'Deutsch und Englisch', reece: 'QNUK Level 3 Close Protection' },
    },
    en: {
      slug: 'discreet-protection',
      name: 'Discreet protection',
      line: 'Unobtrusive and focused on you',
      text: 'Not all protection should be visible. We stay in the background, adapt to your day and remain close to you.',
      details: [
        { title: 'Unobtrusive in appearance', text: 'We adapt clothing and behaviour to the occasion. If you wish, nobody around you will recognise us as protection.' },
        { title: 'Your day stays your own', text: 'We follow your appointments and habits. You decide how close we are and when you would like to be undisturbed.' },
        { title: 'Confidential', text: 'We do not share anything about you, your appointments or the people around you. You decide who knows about our work.' },
      ],
      includes: ['Unobtrusive appearance', 'Adapted to your schedule', 'Confidential handling of your details'],
      who: { calum: 'Private security and operational management experience', craig: 'Close protection training, top of course', daniel: 'German and English', reece: 'QNUK Level 3 Close Protection' },
    },
  },
];

export const personById = id => people.find(p => p.id === id);
export const otherLang = lang => (lang === 'de' ? 'en' : 'de');
