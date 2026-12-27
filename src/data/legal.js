// Text in [square brackets] is still missing and gets highlighted on the page.
const contact = ['[Telefonnummer]', '[E-Mail-Adresse]'];
const contactEn = ['[Phone number]', '[Email address]'];

export const imprint = {
  de: [
    ['Angaben gemäß § 5 DDG', ['[Vor- und Nachname oder Firma mit Rechtsform]', '[Straße und Hausnummer]', '[PLZ und Ort]']],
    ['Kontakt', contact],
    ['Umsatzsteuer', ['Umsatzsteuer-Identifikationsnummer: [falls vorhanden]']],
    ['Aufsichtsbehörde', ['Erlaubnis nach § 34a Gewerbeordnung, erteilt durch: [zuständige Behörde mit Anschrift]']],
    ['Verbraucherstreitbeilegung', ['Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.']],
    ['Bildnachweis', ['Fotos: Pexels']],
  ],
  en: [
    ['Information pursuant to Section 5 DDG', ['[Full name or company with legal form]', '[Street and number]', '[Postcode and city]', 'Germany']],
    ['Contact', contactEn],
    ['VAT', ['VAT identification number: [if available]']],
    ['Supervisory authority', ['Licence under Section 34a of the German Trade Regulation Act (GewO), issued by: [authority and address]']],
    ['Consumer dispute resolution', ['We are neither willing nor obliged to take part in dispute resolution proceedings before a consumer arbitration board.']],
    ['Image credits', ['Photos: Pexels']],
  ],
};

export const privacy = {
  de: [
    ['Verantwortlicher', ['[Vor- und Nachname oder Firma]', '[Anschrift]', ...contact]],
    ['Aufruf der Website', ['Beim Aufruf dieser Website verarbeitet unser Hostinganbieter [Name und Anschrift] technisch notwendige Daten: IP-Adresse, Datum und Uhrzeit, aufgerufene Seite, übertragene Datenmenge, Browser und Betriebssystem. Das ist erforderlich, um die Website auszuliefern und ihre Sicherheit zu gewährleisten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Die Protokolldaten werden nach [Anzahl] Tagen gelöscht.']],
    ['Kontakt per Formular, Telefon oder E-Mail', ['Wenn Sie uns kontaktieren, verarbeiten wir Ihre Angaben, um Ihre Anfrage zu bearbeiten. Im Kontaktformular sind Name, E-Mail-Adresse und Nachricht erforderlich, Unternehmen und Telefon sind freiwillig. Die Angaben werden uns per E-Mail zugestellt und nicht auf der Website gespeichert. Zum Schutz vor Missbrauch speichern wir beim Absenden eine Prüfsumme Ihrer IP-Adresse, die nach einer Stunde nicht mehr verwendet und bei der nächsten Anfrage gelöscht wird. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit es um einen Auftrag oder dessen Anbahnung geht, im Übrigen Art. 6 Abs. 1 lit. f DSGVO. Wir löschen die Daten, sobald sie nicht mehr benötigt werden und keine gesetzlichen Aufbewahrungspflichten bestehen.', 'Bitte senden Sie uns besonders vertrauliche Informationen nicht unverschlüsselt per E-Mail.']],
    ['Cookies und Analyse', ['Diese Website setzt keine Cookies und verwendet keine Analyse- oder Werbedienste. Schriften und Bilder werden von unserem eigenen Webspace geladen.']],
    ['Ihre Rechte', ['Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit. Sie können sich außerdem bei einer Datenschutzaufsichtsbehörde beschweren.', 'Widerspruchsrecht: Verarbeitungen auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO können Sie aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit widersprechen.']],
    ['Stand', ['[Monat und Jahr]']],
  ],
  en: [
    ['Controller', ['[Full name or company]', '[Address]', ...contactEn]],
    ['Visiting this website', ['When you visit this website, our hosting provider [name and address] processes technically necessary data: IP address, date and time, page requested, volume of data transferred, browser and operating system. This is required to deliver the website and keep it secure. The legal basis is Art. 6(1)(f) GDPR. Log data is deleted after [number] days.']],
    ['Contact by form, phone or email', ['If you contact us, we process your details in order to handle your enquiry. The contact form requires your name, email address and message; company and phone are optional. Your details are sent to us by email and are not stored on the website. To prevent misuse, we store a checksum of your IP address when you send the form; it is no longer used after one hour and is deleted with the next enquiry. The legal basis is Art. 6(1)(b) GDPR where the enquiry concerns a contract or its preparation, otherwise Art. 6(1)(f) GDPR. We delete the data once it is no longer needed and no statutory retention periods apply.', 'Please do not send us particularly confidential information by unencrypted email.']],
    ['Cookies and analytics', ['This website sets no cookies and uses no analytics or advertising services. Fonts and images are loaded from our own web space.']],
    ['Your rights', ['You have the right to access, rectification, erasure, restriction of processing and data portability. You may also lodge a complaint with a data protection supervisory authority.', 'Right to object: you may object at any time, on grounds relating to your particular situation, to processing based on Art. 6(1)(f) GDPR.']],
    ['Last updated', ['[Month and year]']],
  ],
};
