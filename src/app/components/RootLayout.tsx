import { useEffect } from 'react';
import { useLocation, Outlet } from 'react-router';

export function RootLayout() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return <Outlet />;
}
