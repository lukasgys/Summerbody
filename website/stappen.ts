/** Het stuk over installeren: per toestel vier stappen, elk met een getekend scherm. Geel staat rond wat je aantikt. */
export type Taal = 'nl' | 'en';
export type Tt = <T>(nl: T, en: T) => T;
const WIT = '#ffffff', STOF = '#a9c0cd', GEEL = '#ffb52e', BLAUW = '#4aa3ff', GROEN = '#34c759', INKT = '#123047', BLAD = '#1c3d52', RIJ = '#29506a', LIJN = '#3f6780', ADRES = 'lukasgys.github.io';

const t = (x: number, y: number, s: string, m = 17, k = WIT, d = 500, a = 'start') => `<text x="${x}" y="${y}" font-size="${m}" fill="${k}" font-weight="${d}" text-anchor="${a}"${d >= 800 ? ' class="kop"' : ''}>${s}</text>`;
const r = (x: number, y: number, b: number, h: number, k: string, rond = 8, extra = '') => `<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${rond}" fill="${k}"${extra}/>`;
const ring = (x: number, y: number, b: number, h: number, rond = 12) => r(x, y, b, h, 'none', rond, ` stroke="${GEEL}" stroke-width="4.5"`);
const lijn = (x: number, y: number, b: number) => r(x, y, b, 1.5, LIJN, 0);
const deel = (x: number, y: number) => `<g transform="translate(${x} ${y})" fill="none" stroke="${WIT}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8H2V23H18V8H14M10 15V0M5 5L10 0L15 5"/></g>`;
const plus = (x: number, y: number) => `<g transform="translate(${x} ${y})" fill="none" stroke="${WIT}" stroke-width="2.4" stroke-linecap="round"><rect x="1" y="1" width="20" height="20" rx="5"/><path d="M11 6V16M6 11H16"/></g>`;
const punten = (x: number, y: number) => [-1, 0, 1].map((i) => `<circle cx="${x + i * 8}" cy="${y}" r="2.6" fill="${WIT}"/>`).join('');
const schuif = (x: number, y: number, k: string, knop = '#fff') => r(x, y, 44, 26, k, 13) + `<circle cx="${x + 31}" cy="${y + 13}" r="10" fill="${knop}"/>`;

/** Een halve telefoon. De kant waar niets gebeurt, vervaagt. */
function toestel(inhoud: string, naam: string, onder: boolean) {
  const y = onder ? -60 : 6;
  return `<svg viewBox="0 0 240 300" aria-hidden="true"><defs><clipPath id="k${naam}"><rect x="9" y="${y}" width="222" height="354" rx="30"/></clipPath><linearGradient id="v${naam}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="${onder ? 1 : 0}"/><stop offset="1" stop-color="#fff" stop-opacity="${onder ? 0 : 1}"/></linearGradient></defs><g clip-path="url(#k${naam})"><rect y="-60" width="240" height="420" fill="#0d2435"/>${inhoud}</g><rect x="9" y="${y}" width="222" height="354" rx="30" fill="none" stroke="#5d7c8f" stroke-width="5"/><rect y="${onder ? 0 : 254}" width="240" height="46" fill="url(#v${naam})"/></svg>`;
}

export function schermen(tt: Tt, hier: string) {
  const logo = (x: number, y: number, m: number) => `<image href="${hier}logo.svg" x="${x}" y="${y}" width="${m}" height="${m}"/>`;
  const adres = r(24, 26, 192, 34, BLAD, 17) + t(120, 49, ADRES, 16, WIT, 500, 'middle');
  const android = [
    adres + logo(34, 84, 42) + t(86, 102, 'Summer', 21, WIT, 800) + t(86, 124, 'Body', 21, WIT, 800) + t(34, 156, tt('Thuis trainen', 'Train at home'), 17, STOF) + r(34, 184, 172, 46, GEEL, 9) + t(120, 214, 'Download', 21, INKT, 700, 'middle') + ring(27, 177, 186, 60, 14),
    adres + r(22, 84, 196, 124, BLAD, 18) + t(38, 116, 'summer-body.apk', 19, WIT, 700) + t(38, 141, tt('Bestand gedownload', 'File downloaded'), 16, STOF) + t(200, 186, tt('Openen', 'Open'), 20, GEEL, 750, 'end') + ring(tt(112, 134), 160, tt(100, 78), 38, 12),
    t(28, 58, tt('Instellingen', 'Settings'), 24, WIT, 750) + r(20, 78, 200, 62, BLAD, 14) + `<circle cx="48" cy="109" r="15" fill="${RIJ}"/><circle cx="48" cy="109" r="6" fill="${BLAUW}"/>` + t(74, 115, tt('Je browser', 'Your browser'), 18, WIT, 600) + r(20, 156, 200, 72, BLAD, 14) + t(34, 187, tt('Toestaan van', 'Allow from'), 17, WIT, 600) + t(34, 209, tt('deze bron', 'this source'), 17, WIT, 600) + schuif(162, 179, GEEL, INKT) + ring(153, 171, 62, 42, 21),
    r(20, 54, 200, 176, BLAD, 24) + logo(36, 76, 40) + t(86, 102, 'Summer Body', 18, WIT, 700) + t(36, 143, tt('Wil je deze app', 'Do you want to'), 17, STOF) + t(36, 165, tt('installeren?', 'install this app?'), 17, STOF) + t(33, 207, tt('Annuleer', 'Cancel'), 15, STOF, 600) + t(206, 208, tt('Installeren', 'Install'), 17, GEEL, 750, 'end') + ring(tt(110, 146), 185, tt(105, 69), 34, 11),
  ];
  const balk = r(24, 232, 34, 34, BLAD, 17) + `<path d="M44 242L37 249L44 256" fill="none" stroke="${STOF}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` + r(64, 232, 112, 34, BLAD, 17) + r(182, 232, 34, 34, BLAD, 17) + punten(199, 249);
  const iphone = [
    logo(26, 34, 44) + t(26, 112, tt('Zet Summer Body', 'Put Summer Body'), 21, WIT, 700) + t(26, 138, tt('op je beginscherm', 'on your Home Screen'), tt(21, 19), WIT, 700) + t(26, 172, tt('Dan opent ze als', 'Then it opens like'), 16, STOF) + t(26, 193, tt('een gewone app.', 'a regular app.'), 16, STOF) + r(24, 232, 192, 38, BLAD, 19) + t(120, 257, ADRES, 17, WIT, 600, 'middle') + ring(18, 226, 204, 50, 25),
    r(64, 74, 152, 144, BLAD, 20) + t(108, 158, tt('Bladwijzers', 'Bookmarks'), 18, STOF) + t(108, 198, tt('Nieuwe tab', 'New Tab'), 18, STOF) + deel(80, 95) + t(108, 114, tt('Deel', 'Share'), 21, WIT, 750) + lijn(80, 133, 120) + `<g fill="none" stroke="${STOF}" stroke-width="2.2" stroke-linejoin="round"><path d="M82 143H96V162L89 156L82 162Z"/><rect x="80" y="184" width="18" height="16" rx="4"/></g>` + balk + t(120, 254, 'lukasgys', 15, STOF, 500, 'middle') + ring(71, 83, 138, 46, 14) + ring(177, 227, 44, 44, 22),
    r(9, 40, 222, 320, BLAD, 26) + r(102, 50, 36, 4, LIJN, 2) + logo(26, 70, 38) + t(74, 88, 'Summer Body', 18, WIT, 700) + t(74, 108, ADRES, 14, STOF) + r(22, 132, 196, 134, RIJ, 14) + t(36, 161, tt('Kopieer', 'Copy'), 17, STOF) + `<g fill="none" stroke="${STOF}" stroke-width="2.2"><rect x="186" y="150" width="11" height="13" rx="2"/><path d="M190 146H201V159"/></g>` + lijn(36, 175, 168) + t(36, 206, tt('Zet op', 'Add to'), 17, WIT, 750) + t(36, 226, tt('beginscherm', 'Home Screen'), 17, WIT, 750) + plus(182, 200) + lijn(36, 240, 168) + ring(16, 178, 208, 60, 14),
    r(9, 28, 222, 330, BLAD, 26) + `<path d="M30 52L42 64M42 52L30 64" stroke="${STOF}" stroke-width="3" stroke-linecap="round"/>` + r(tt(126, 158), 42, tt(90, 58), 34, BLAUW, 17) + t(tt(171, 187), 65, tt('Voeg toe', 'Add'), 18, '#08192b', 750, 'middle') + ring(tt(120, 152), 36, tt(102, 70), 46, 23) + r(22, 102, 196, 72, RIJ, 14) + logo(34, 117, 42) + t(88, 134, 'Summer Body', 18, WIT, 700) + t(88, 156, ADRES, 14, STOF) + r(22, 186, 196, 60, RIJ, 14) + t(36, 212, tt('Open als', 'Open as'), 17, WIT, 600) + t(36, 233, tt('webapp', 'Web App'), 17, WIT, 600) + schuif(162, 203, GROEN),
  ];
  return { android: android.map((s, i) => toestel(s, `a${i}`, false)), iphone: iphone.map((s, i) => toestel(s, `i${i}`, i < 3)) };
}
