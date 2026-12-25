// Ruimt de oude offline versie op. Enkel de eigen bestanden: CaliCam en de nieuwe app staan op hetzelfde domein.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  for (const naam of await caches.keys()) if (naam.endsWith('/Summerbody/')) await caches.delete(naam);
  await self.registration.unregister();
  for (const venster of await self.clients.matchAll({ type: 'window' })) venster.navigate(venster.url).catch(() => {});
})()));
