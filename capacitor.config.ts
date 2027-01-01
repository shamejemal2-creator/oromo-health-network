import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.oromohealth.app',
  appName: 'Oromo Health',
  webDir: 'www',
  android: {
    allowMixedContent: false
  }
};

export default config;
