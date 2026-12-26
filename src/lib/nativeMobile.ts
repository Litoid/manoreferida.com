interface CapacitorAppPlugin {
  addListener: (
    eventName: 'backButton',
    listenerFunc: (data: { canGoBack: boolean }) => void
  ) => Promise<{ remove: () => Promise<void> }> | { remove: () => void };
  exitApp: () => void;
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
  Plugins?: {
    App?: CapacitorAppPlugin;
  };
}

function getCapacitor(): CapacitorGlobal | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
}

export function isNativeAndroid(): boolean {
  const cap = getCapacitor();
  return Boolean(cap?.isNativePlatform?.() && cap.getPlatform?.() === 'android');
}

/**
 * Ensures top/bottom safe-area clearance on Android 15/16 edge-to-edge WebViews
 * where env(safe-area-inset-top) may report 0px.
 */
export function applyNativeSafeAreaFallbacks(): void {
  if (typeof document === 'undefined') return;
  if (isNativeAndroid()) {
    document.documentElement.style.setProperty('--mr-native-top-inset', '36px');
    document.documentElement.style.setProperty('--mr-native-bottom-inset', '16px');
  }
}

/**
 * Intercepts Android hardware/gesture Back button so it navigates back in React Router
 * or dismisses open modals instead of closing the app immediately.
 */
export function registerAndroidBackHandler(onBack: () => boolean): () => void {
  const cap = getCapacitor();
  const appPlugin = cap?.Plugins?.App;
  if (!appPlugin?.addListener) {
    return () => {};
  }

  let handle: { remove: () => Promise<void> | void } | null = null;
  const maybePromise = appPlugin.addListener('backButton', () => {
    const handled = onBack();
    if (!handled) {
      appPlugin.exitApp();
    }
  });

  if (maybePromise && typeof (maybePromise as Promise<unknown>).then === 'function') {
    void (maybePromise as Promise<{ remove: () => Promise<void> }>).then((h) => {
      handle = h;
    });
  } else {
    handle = maybePromise as { remove: () => void };
  }

  return () => {
    if (handle?.remove) {
      void handle.remove();
    }
  };
}
