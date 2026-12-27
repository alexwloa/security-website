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
      facts: ['Erste Hilfe, auch für Kinder', 'Ausweich- und Fahrsicherheitstraining', 'Lkw-Führerschein (HGV Class 1)'],
    },
    en: {
      role: 'Team member',
      line: 'Trained close protection operative',
      facts: ['First Aid at Work and Paediatric First Aid', 'Evasive and advanced driving training', 'HGV Class 1 driver'],
    },
  },
];


export const personById = id => people.find(p => p.id === id);
// The flyer names Calum as the contact for the whole team.
export const lead = personById('calum');
