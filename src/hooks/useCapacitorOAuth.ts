import { useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { supabase } from '@/integrations/supabase/client';

/**
 * Hook to handle OAuth redirects on Capacitor (Android/iOS).
 * Listens for deep link / appUrlOpen events after Google OAuth redirect.
 */
export const useCapacitorOAuth = () => {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const handleAppUrlOpen = async ({ url }: { url: string }) => {
      // Check if this is an OAuth callback
      if (url.includes('access_token') || url.includes('refresh_token') || url.includes('code=')) {
        // Close the in-app browser
        try {
          await Browser.close();
        } catch (_) {
          // Browser might already be closed
        }

        // Extract tokens from the URL hash or query params
        const urlObj = new URL(url);
        const hashParams = new URLSearchParams(urlObj.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');

        if (accessToken && refreshToken) {
          await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
        }
      }
    };

    CapacitorApp.addListener('appUrlOpen', handleAppUrlOpen);

    return () => {
      CapacitorApp.removeAllListeners();
    };
  }, []);
};

/**
 * Check if running on a native Capacitor platform
 */
export const isNativePlatform = () => Capacitor.isNativePlatform();
