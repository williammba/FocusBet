import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.73ace7624427463fba2dcba6f7c55e4f',
  appName: 'focusbetfb',
  webDir: 'dist',
  server: {
    url: 'https://73ace762-4427-463f-ba2d-cba6f7c55e4f.lovableproject.com?forceHideBadge=true',
    cleartext: true
  },
  plugins: {
    Browser: {
      // Ensures OAuth redirects are handled properly
    }
  },
  android: {
    allowMixedContent: true
  }
};

export default config;
