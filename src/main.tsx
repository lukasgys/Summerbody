import '@fontsource-variable/anybody/wdth.css';
import '@fontsource-variable/instrument-sans/wght.css';
import './styles/app.css';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App';

// Op iPhone blijft de app vaak dagen op de achtergrond open. Daarom kijken we ook bij het terugkeren of er een nieuwe versie is.
// Niet tijdens een training, want na een update herlaadt de app zichzelf.
registerSW({
  immediate: true,
  onRegisteredSW(_url, registration) {
    let last = performance.now();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden || performance.now() - last < 10 * 60_000 || /\/(training|uitdaging)/.test(location.pathname)) return;
      last = performance.now();
      registration?.update().catch(() => {});
    });
  },
});
createRoot(document.getElementById('root')!).render(<App />);
