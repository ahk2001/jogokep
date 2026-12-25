let cachedIsIos: boolean | null = null;
let cachedIsMobile: boolean | null = null;

export function isIosDevice(): boolean {
  if (cachedIsIos !== null) return cachedIsIos;
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  cachedIsIos =
    /iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  return cachedIsIos;
}

export function isMobileDevice(): boolean {
  if (cachedIsMobile !== null) return cachedIsMobile;
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  cachedIsMobile =
    isIosDevice() ||
    /Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua) ||
    (typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches);
  return cachedIsMobile;
}

/**
 * Limita o devicePixelRatio para evitar travamentos e alto uso de memória GPU
 * em telas Retina 3x do iOS Safari / WebView.
 */
export function getSafeDevicePixelRatio(maxDesktop = 2, maxMobile = 1.5): number {
  if (typeof window === 'undefined') return 1;
  const raw = window.devicePixelRatio || 1;
  const cap = isIosDevice() || isMobileDevice() ? maxMobile : maxDesktop;
  return Math.max(1, Math.min(raw, cap));
}
