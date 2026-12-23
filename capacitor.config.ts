import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Na de eerste publicatie in Google Play kan dit nooit meer veranderen.
  appId: 'com.lukasgys.summerbody',
  appName: 'Summer Body',
  webDir: 'dist-android',
  backgroundColor: '#123047',
  plugins: {
    LocalNotifications: { smallIcon: 'ic_stat_runner', iconColor: '#FFB52E' },
  },
};

export default config;
