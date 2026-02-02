import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';

interface SecurityCheckResult {
  isSecure: boolean;
  threats: string[];
  isChecking: boolean;
}

// List of known hacking/cheating apps package names
const SUSPICIOUS_PACKAGES = [
  'com.chelpus.lackypatch',
  'com.dimonvideo.luckypatcher',
  'com.chelpus.luckypatcher',
  'com.android.vending.billing.InAppBillingService.LUCK',
  'com.android.vending.billing.InAppBillingService.CRAC',
  'com.android.vending.billing.InAppBillingService.LACK',
  'com.android.vendinc',
  'com.appcake',
  'ac.market.store',
  'org.blackmart.market',
  'com.blackmartalpha',
  'org.happymod.happymod',
  'io.happymod.happymod',
  'com.topjohnwu.magisk',
  'com.kingroot.kinguser',
  'com.kingo.root',
  'com.kingouser.com',
  'com.smedialink.oneclickroot',
  'com.thirdparty.superuser',
  'eu.chainfire.supersu',
  'com.koushikdutta.superuser',
  'com.noshufou.android.su',
  'com.noshufou.android.su.elite',
  'com.yellowes.su',
  'com.zachspong.temprootremovejb',
  'com.ramdroid.appquarantine',
  'com.devadvance.rootcloak',
  'de.robv.android.xposed.installer',
  'com.saurik.substrate',
  'com.amphoras.hidemyroot',
  'com.formyhm.hideroot',
  'com.formyhm.hiderootpremium',
  'com.android.vending.billing.InAppBillyService.COIN',
  'com.cih.game_cih',
  'com.game.guardian',
  'catch_.me_.if_.you_.can_',
  'com.github.oneminusone.disableaccountmanager',
];

// Known root-related paths
const ROOT_PATHS = [
  '/system/app/Superuser.apk',
  '/sbin/su',
  '/system/bin/su',
  '/system/xbin/su',
  '/data/local/xbin/su',
  '/data/local/bin/su',
  '/system/sd/xbin/su',
  '/system/bin/failsafe/su',
  '/data/local/su',
  '/su/bin/su',
  '/system/xbin/daemonsu',
  '/system/etc/init.d/99telecominfomern',
  '/system/lib/libdaemon.so',
  '/system/lib/libsqlite.so',
  '/system/xbin/busybox',
  '/system/bin/busybox',
  '/data/adb/magisk',
  '/data/data/com.topjohnwu.magisk',
  '/sbin/.magisk',
  '/cache/.disable_magisk',
  '/dev/.magisk.unblock',
];

export const useSecurityCheck = (): SecurityCheckResult => {
  const [isSecure, setIsSecure] = useState(true);
  const [threats, setThreats] = useState<string[]>([]);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const performSecurityCheck = async () => {
      const detectedThreats: string[] = [];

      // Only run native checks on mobile platforms
      if (Capacitor.isNativePlatform()) {
        try {
          // Check for debugger
          if (typeof (window as any).cordova !== 'undefined') {
            // Cordova/Capacitor environment
            const isDebuggable = await checkDebuggable();
            if (isDebuggable) {
              detectedThreats.push('debugger_detected');
            }
          }

          // Check for emulator (basic check)
          const isEmulator = await checkEmulator();
          if (isEmulator) {
            detectedThreats.push('emulator_detected');
          }

          // Check for tampering indicators
          const isTampered = await checkTampering();
          if (isTampered) {
            detectedThreats.push('tampering_detected');
          }

        } catch (error) {
          console.error('Security check error:', error);
        }
      }

      // Web-based security checks
      try {
        // Check for DevTools (basic)
        const devToolsOpen = checkDevTools();
        if (devToolsOpen) {
          detectedThreats.push('devtools_detected');
        }

        // Check for automation tools
        const automationDetected = checkAutomation();
        if (automationDetected) {
          detectedThreats.push('automation_detected');
        }

      } catch (error) {
        console.error('Web security check error:', error);
      }

      setThreats(detectedThreats);
      setIsSecure(detectedThreats.length === 0);
      setIsChecking(false);
    };

    performSecurityCheck();
  }, []);

  return { isSecure, threats, isChecking };
};

// Check if app is debuggable
const checkDebuggable = async (): Promise<boolean> => {
  try {
    // Check for common debug indicators
    if ((window as any).webkit?.messageHandlers?.debug) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
};

// Basic emulator detection
const checkEmulator = async (): Promise<boolean> => {
  try {
    const userAgent = navigator.userAgent.toLowerCase();
    const emulatorIndicators = [
      'android sdk',
      'emulator',
      'simulator',
      'sdk_gphone',
      'google_sdk',
      'goldfish',
      'ranchu',
    ];
    
    return emulatorIndicators.some(indicator => userAgent.includes(indicator));
  } catch {
    return false;
  }
};

// Check for tampering
const checkTampering = async (): Promise<boolean> => {
  try {
    // Check for Frida
    const fridaCheck = typeof (window as any).frida !== 'undefined';
    
    // Check for Xposed
    const xposedCheck = typeof (window as any).XposedBridge !== 'undefined';
    
    return fridaCheck || xposedCheck;
  } catch {
    return false;
  }
};

// Check for DevTools
const checkDevTools = (): boolean => {
  try {
    const threshold = 160;
    const widthThreshold = window.outerWidth - window.innerWidth > threshold;
    const heightThreshold = window.outerHeight - window.innerHeight > threshold;
    
    return widthThreshold || heightThreshold;
  } catch {
    return false;
  }
};

// Check for automation tools
const checkAutomation = (): boolean => {
  try {
    const automationIndicators = [
      (navigator as any).webdriver,
      (window as any).__selenium_unwrapped,
      (window as any).__webdriver_evaluate,
      (window as any).__webdriver_script_fn,
      (window as any).__webdriver_script_func,
      (window as any).$cdc_asdjflasutopfhvcZLmcfl_,
      (window as any).$wdc_,
      (window as any)._phantom,
      (window as any).__nightmare,
      (window as any).callPhantom,
      (window as any).domAutomation,
      (window as any).domAutomationController,
    ];

    return automationIndicators.some(indicator => !!indicator);
  } catch {
    return false;
  }
};

// Export suspicious packages for native plugin use
export const getSuspiciousPackages = () => SUSPICIOUS_PACKAGES;
export const getRootPaths = () => ROOT_PATHS;
