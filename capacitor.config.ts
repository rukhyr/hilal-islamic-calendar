import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.hilalcalendar.app',
  appName: 'Hilal Calendar',
  webDir: 'dist',
  backgroundColor: '#071612',
  android: {
    allowMixedContent: false,
    backgroundColor: '#071612',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1100,
      backgroundColor: '#063B2C',
      showSpinner: false,
      androidSplashResourceName: 'splash',
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      overlaysWebView: false,
      style: 'DARK',
      backgroundColor: '#063B2C',
    },
  },
};

export default config;
