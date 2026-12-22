import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Na de eerste publicatie in Google Play kan dit nooit meer veranderen.
  appId: 'io.github.r1075032.summerbody',
  appName: 'Summer Body',
  webDir: 'dist-android',
  backgroundColor: '#123047',
  plugins: {
    LocalNotifications: { smallIcon: 'ic_stat_sun', iconColor: '#FFB52E' },
  },
};

export default config;
