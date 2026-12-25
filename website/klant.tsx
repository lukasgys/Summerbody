import type { ReactNode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { MovingFigure } from '../src/components/MovingFigure';
import { setLang } from '../src/i18n';
import { Demo } from './demo';

setLang(document.documentElement.lang === 'en' ? 'en' : 'nl');
// Wie minder beweging instelde, krijgt een stilstaande figuur. Die verschilt van de HTML, dus dan tekenen we opnieuw.
const stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
const teken = (id: string, inhoud: ReactNode) => { const plek = document.getElementById(id)!; if (stil) createRoot(plek).render(inhoud); else hydrateRoot(plek, inhoud); };
teken('held', <MovingFigure name="Push-Ups" />);
teken('demo', <Demo />);

// Kiest vanzelf het toestel van de bezoeker. Zonder script staan de twee stukken gewoon onder elkaar.
const keuze = document.querySelector<HTMLElement>('.keuze')!, tabs = [...keuze.querySelectorAll('button')];
const panelen = tabs.map((b) => document.getElementById(b.getAttribute('aria-controls')!)!), deel = keuze.closest('section')!;
keuze.hidden = false;
deel.classList.add('metkeuze');
panelen.forEach((p, i) => { p.setAttribute('role', 'tabpanel'); p.removeAttribute('aria-label'); p.setAttribute('aria-labelledby', tabs[i].id); });
const kies = (i: number) => tabs.forEach((b, j) => { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1; panelen[j].hidden = j !== i; });
const volg = () => { const i = panelen.findIndex((p) => `#${p.id}` === location.hash); if (i >= 0) { kies(i); deel.scrollIntoView(); } };
tabs.forEach((b, i) => {
  b.onclick = () => kies(i);
  b.onkeydown = (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { kies(1 - i); tabs[1 - i].focus(); } };
});
kies(/iPhone|iPad|iPod/.test(navigator.userAgent) ? 1 : 0);
addEventListener('hashchange', volg);
document.querySelectorAll<HTMLAnchorElement>('a[href="#android"],a[href="#iphone"]').forEach((a) => { a.onclick = (e) => { e.preventDefault(); history.replaceState(null, '', a.hash); volg(); }; });
volg();
