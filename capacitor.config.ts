import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.oromohealth.app',
  appName: 'Oromo Health',
  webDir: 'www',
  server: {
    url: 'https://oromohealthwebsitevercel.app',
    cleartext: false
  },
  android: {
    allowMixedContent: false
  }
};

export default config;
