import { useLocation, useNavigate } from 'react-router';
import { useEffect, useRef } from 'react';
import { ANDROID } from './native';

/** De plaats in de geschiedenis van deze sessie. React Router houdt die zelf bij. */
const index = (): number => window.history.state?.idx ?? 0;
/** Welke pagina op welke plaats staat, zodat "Terug naar voeding" weet of dat ook echt de vorige is. */
const pages: string[] = [];

type Place = Record<string, unknown>;

/** Houdt de geschiedenis bij en geeft Android de terugtoets. Eén keer gebruiken, bovenaan de app. */
export function useBackButton() {
  const { pathname, state } = useLocation();
  // Bij de eerste vraag van het startscherm is er niets om naar terug te gaan.
  const start = pathname === '/setup' && !(state as Place | null)?.step;
  useEffect(() => {
    pages[index()] = pathname;
    if (!ANDROID) return;
    // MainActivity roept dit aan. Bij false gaat de app naar de achtergrond.
    Object.assign(window, {
      summerBodyBack: () => {
        if (start || index() === 0) return false;
        window.history.back();
        return true;
      },
    });
  });
}

/** Gaat terug naar een pagina: een stap terug als dat de vorige was, anders erheen zonder extra stap. */
export function useReturn() {
  const navigate = useNavigate();
  return (path: string) => {
    if (index() > 0 && pages[index() - 1] === path) navigate(-1);
    else navigate(path, { replace: true });
  };
}

/** Een venster of stap binnen een pagina die de terugtoets weer sluit. */
export function useLayer<T>(key: string): [T | undefined, (value: T) => void, () => void] {
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const place = state as Place | null;
  return [
    place?.[key] as T | undefined,
    (value) => navigate(pathname, { state: { ...place, [key]: value }, preventScrollReset: true }),
    () => navigate(-1),
  ];
}

/** Een keuze op een pagina, zoals de week, die er nog staat als je terugkomt. */
export function usePlace<T>(key: string, initial: T): [T, (value: T) => void] {
  const { pathname, state } = useLocation();
  const navigate = useNavigate();
  const place = state as Place | null;
  return [
    (place?.[key] as T | undefined) ?? initial,
    (value) => navigate(pathname, { replace: true, state: { ...place, [key]: value }, preventScrollReset: true }),
  ];
}

/** Opent een dialoogvenster zolang het op het scherm staat en vraagt maar één keer om te sluiten. */
export function useDialog(onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const leaving = useRef(false);
  const close = () => {
    if (leaving.current) return;
    leaving.current = true;
    onClose();
  };
  useEffect(() => {
    const element = ref.current!;
    leaving.current = false;
    element.showModal();
    document.documentElement.classList.add('locked');
    return () => {
      leaving.current = true;
      document.documentElement.classList.remove('locked');
      element.close();
    };
  }, []);
  return { ref, close };
}
