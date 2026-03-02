import { useEffect, useCallback, useRef } from 'react';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { supabase } from '@/integrations/supabase/client';
import i18next from 'i18next';
import { toast } from 'sonner';

/**
 * Hook to handle OAuth redirects on Capacitor (Android/iOS).
 * Listens for deep link / appUrlOpen events after Google OAuth redirect.
 * Also detects when the user cancels the OAuth flow (browser closed without redirect).
 */
export const useCapacitorOAuth = (onLoadingChange?: (loading: boolean) => void) => {
  const oauthPendingRef = useRef(false);

  const handleBrowserFinished = useCallback(() => {
    // If OAuth is still pending when browser closes, user cancelled
    if (oauthPendingRef.current) {
      oauthPendingRef.current = false;
      onLoadingChange?.(false);
      toast.info(i18next.t('auth.googleCancelled'));
    }
  }, [onLoadingChange]);

  const markOAuthStarted = useCallback(() => {
    oauthPendingRef.current = true;
  }, []);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const handleAppUrlOpen = async ({ url }: { url: string }) => {
      // OAuth callback received — mark as no longer pending
      if (url.includes('access_token') || url.includes('refresh_token') || url.includes('code=')) {
        oauthPendingRef.current = false;

        try {
          await Browser.close();
        } catch (_) {
          // Browser might already be closed
        }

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

        onLoadingChange?.(false);
      }
    };

    CapacitorApp.addListener('appUrlOpen', handleAppUrlOpen);

    // Listen for browser closed event (user pressed back / cancelled)
    Browser.addListener('browserFinished', handleBrowserFinished);

    return () => {
      CapacitorApp.removeAllListeners();
      Browser.removeAllListeners();
    };
  }, [handleBrowserFinished, onLoadingChange]);

  return { markOAuthStarted };
};

/**
 * Check if running on a native Capacitor platform
 */
export const isNativePlatform = () => Capacitor.isNativePlatform();
