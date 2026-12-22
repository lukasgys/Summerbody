import '@fontsource-variable/anybody/wdth.css';
import '@fontsource-variable/instrument-sans/wght.css';
import './styles/app.css';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from './App';

registerSW({ immediate: true });
createRoot(document.getElementById('root')!).render(<App />);
