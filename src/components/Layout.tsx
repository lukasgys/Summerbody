import { Apple, Dumbbell, LineChart, Settings, Sun } from 'lucide-react';
import { t, td } from '../i18n';
import { Navigate, NavLink, Outlet, useLocation } from 'react-router';
import { useStore } from '../store';

const NAV = [
  { to: '/', label: 'Vandaag', icon: Sun },
  { to: '/workouts', label: 'Workouts', icon: Dumbbell },
  { to: '/nutrition', label: 'Voeding', icon: Apple },
  { to: '/progress', label: 'Voortgang', icon: LineChart },
  { to: '/settings', label: 'Instellingen', icon: Settings },
];

const FOOD = ['/nutrition', '/eetvoorkeuren', '/eigen-schema'];
const PUBLIC = ['/privacy', '/terms'];

export function Layout() {
  const { state, reset } = useStore();
  const { pathname } = useLocation();

  if (!state.setupDone && !PUBLIC.includes(pathname.replace(/\/$/, ''))) return <Navigate to="/setup" replace />;
  if (!state.nutrition && FOOD.includes(pathname.replace(/\/$/, ''))) return <Navigate to="/voeding-aan" replace />;
  const items = NAV.filter(({ to }) => state.nutrition || to !== '/nutrition');

  return (
    <div className="shell">
      <a className="skip" href="#inhoud" onClick={(e) => { e.preventDefault(); document.getElementById('inhoud')?.focus(); }}>
        {t('Naar de inhoud')}
      </a>
      {state.setupDone && (
        <nav className="nav" style={{ '--items': items.length } as React.CSSProperties} aria-label={t('Hoofdmenu')}>
          <span className="brand" aria-hidden="true">Summer Body</span>
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => (isActive || (to === '/' && pathname === '/reeks') || (to === '/progress' && pathname === '/trofeeen') || (to === '/workouts' && pathname.startsWith('/workout')) || (to === '/nutrition' && FOOD.includes(pathname)) ? 'active' : '')}
            >
              <Icon aria-hidden="true" />
              <span>{td(label)}</span>
            </NavLink>
          ))}
        </nav>
      )}
      <main id="inhoud" tabIndex={-1}>
        {state.demo && (
          <div className="demo-bar">
            <p>{t('Je bekijkt voorbeeldgegevens.')}</p>
            <button className="link" onClick={() => { reset(); }}>{t('Eigen plan maken')}</button>
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
}
