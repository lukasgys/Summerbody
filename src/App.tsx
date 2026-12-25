import { Trophies } from './pages/Trophies';
import { createBrowserRouter, createHashRouter, Navigate, Outlet, RouterProvider, ScrollRestoration, useLocation } from 'react-router';
import { t } from './i18n';
import { useBackButton } from './lib/back';
import { useUpdate } from './lib/update';
import { UpdateScreen } from './pages/Install';
import { Layout } from './components/Layout';
import { CustomPlanPage, FoodPreferences } from './pages/FoodPages';
import { ChallengePage } from './pages/ChallengePage';
import { Levels } from './pages/Levels';
import { NotFound, Privacy, Terms } from './pages/Info';
import { Nutrition } from './pages/Nutrition';
import { Progress } from './pages/Progress';
import { Settings } from './pages/Settings';
import { Setup } from './pages/Setup';
import { Streak } from './pages/Streak';
import { Today } from './pages/Today';
import { TrainingPage } from './pages/Training';
import { WorkoutPage } from './pages/Workout';
import { Workouts } from './pages/Workouts';
import { StartFood } from './pages/StartFood';
import { StoreProvider } from './store';

function Crash() {
  return (
    <main className="page narrow">
      <h1>{t('De app is vastgelopen')}</h1>
      <p>{t('Je gegevens staan nog op dit toestel. Laad de pagina opnieuw om verder te gaan.')}</p>
      <button className="btn primary" onClick={() => location.reload()}>{t('Opnieuw laden')}</button>
    </main>
  );
}

/** Onthoudt ook waar je op een pagina stond, zodat je na een stap terug verdergaat op dezelfde plek. */
function Root() {
  useBackButton();
  const update = useUpdate(), { pathname } = useLocation();
  // Wie aan het trainen is, maakt dat eerst af.
  if (update && !/^\/(training|uitdaging)/.test(pathname)) return <UpdateScreen />;
  return <><ScrollRestoration /><Outlet /></>;
}

const pages = [
  { path: '/setup', element: <Setup />, errorElement: <Crash /> },
  { path: '/training/:week/:day/:kind?', element: <TrainingPage />, errorElement: <Crash /> },
  { path: '/uitdaging', element: <ChallengePage />, errorElement: <Crash /> },
  {
    element: <Layout />,
    errorElement: <Crash />,
    children: [
      { path: '/', element: <Today /> },
      { path: '/reeks', element: <Streak /> },
      { path: '/levels', element: <Levels /> },
      { path: '/trofeeen', element: <Trophies /> },
      { path: '/workouts', element: <Workouts /> },
      { path: '/workout/:day', element: <WorkoutPage /> },
      { path: '/workout/:week/:day/:kind?', element: <WorkoutPage /> },
      { path: '/voeding-aan', element: <StartFood /> },
      { path: '/nutrition', element: <Nutrition /> },
      { path: '/eetvoorkeuren', element: <FoodPreferences /> },
      { path: '/eigen-schema', element: <CustomPlanPage /> },
      { path: '/progress', element: <Progress /> },
      { path: '/settings', element: <Settings /> },
      { path: '/privacy', element: <Privacy /> },
      { path: '/terms', element: <Terms /> },
      { path: '/index.html', element: <Navigate to="/" replace /> },
      { path: '*', element: <NotFound /> },
    ],
  },
];
const routes = [{ element: <Root />, errorElement: <Crash />, children: pages }];

// Een los HTML-bestand heeft geen server, dus daar staan de routes achter een #.
const router =
  import.meta.env.MODE === 'single'
    ? createHashRouter(routes)
    : createBrowserRouter(routes, { basename: import.meta.env.BASE_URL.replace(/\/$/, '') });

export function App() {
  return (
    <StoreProvider>
      <RouterProvider router={router} />
    </StoreProvider>
  );
}
