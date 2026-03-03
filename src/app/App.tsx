import { RouterProvider } from 'react-router';
import { router } from './routes';
import { Component, ReactNode, useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { motion, AnimatePresence } from 'motion/react';

function PWAUpdatePrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegistered(r) {
      console.log('SW Registered: ' + r);
    },
    onRegisterError(error) {
      console.log('SW registration error', error);
    },
  });

  const close = () => {
    setOfflineReady(false);
    setNeedRefresh(false);
  };

  return (
    <AnimatePresence>
      {(offlineReady || needRefresh) && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-20 left-4 right-4 z-50"
        >
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-4 shadow-2xl">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <h3 className="text-white font-medium mb-1">
                  {offlineReady ? 'App is klaar voor offline gebruik! 🎉' : 'Nieuwe update beschikbaar! ���'}
                </h3>
                <p className="text-white/80 text-sm">
                  {offlineReady
                    ? 'Je kunt de app nu ook zonder internet gebruiken.'
                    : 'Klik op "Update" om de nieuwste versie te installeren.'}
                </p>
              </div>
            </div>
            <div className="flex gap-2 mt-3">
              {needRefresh && (
                <button
                  onClick={() => updateServiceWorker(true)}
                  className="flex-1 bg-white text-blue-600 px-4 py-2 rounded-lg font-medium text-sm"
                >
                  Update nu
                </button>
              )}
              <button
                onClick={close}
                className="px-4 py-2 rounded-lg font-medium text-sm text-white/90 hover:bg-white/10"
              >
                {needRefresh ? 'Later' : 'Sluiten'}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

class ErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-6 max-w-md">
            <h1 className="text-2xl text-white font-bold mb-2">Oeps, er ging iets mis</h1>
            <p className="text-slate-400 mb-4">
              {this.state.error?.message || 'Er is een onverwachte fout opgetreden'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors w-full"
            >
              Herlaad pagina
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <RouterProvider router={router} />
      <PWAUpdatePrompt />
    </ErrorBoundary>
  );
}