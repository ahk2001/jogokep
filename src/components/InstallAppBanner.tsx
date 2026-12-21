import { useEffect, useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';

const DISMISS_KEY = 'arcade-familia-install-dismissed-v1';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    nav.standalone === true
  );
}

function detectIosSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const isIos =
    /iPhone|iPad|iPod/i.test(ua) ||
    (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
  if (!isIos) return false;
  const isOtherBrowser = /CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);
  return !isOtherBrowser;
}

function readDismissed(): boolean {
  try {
    return window.localStorage.getItem(DISMISS_KEY) === '1';
  } catch {
    return false;
  }
}

export function InstallAppBanner() {
  const [dismissed, setDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return readDismissed();
  });
  const [standalone, setStandalone] = useState<boolean>(() => isStandaloneMode());
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showIosTip, setShowIosTip] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    setStandalone(isStandaloneMode());
    setShowIosTip(detectIosSafari() && !isStandaloneMode());

    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setDeferredPrompt(null);
      setStandalone(true);
      setShowIosTip(false);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Falha silenciosa se localStorage estiver indisponível
    }
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setStandalone(true);
      }
    } catch {
      // Ignora erro se prompt for cancelado pelo navegador
    } finally {
      setDeferredPrompt(null);
    }
  };

  if (dismissed || standalone) return null;
  if (!deferredPrompt && !showIosTip) return null;

  return (
    <aside
      aria-label="Instalar aplicativo"
      className="mx-auto flex w-full max-w-md items-center justify-between gap-2 rounded-2xl border-2 border-white/80 bg-white/75 px-3 py-1.5 shadow-sm backdrop-blur-sm"
    >
      <div className="flex min-w-0 items-center gap-2">
        <Smartphone className="h-4 w-4 shrink-0 text-indigo-600" />
        {deferredPrompt ? (
          <span className="truncate text-xs font-semibold text-slate-700">
            Instalar na tela inicial
          </span>
        ) : (
          <p className="flex flex-wrap items-center gap-1 text-[11px] font-semibold text-slate-700">
            <span>Instalar:</span>
            <span className="inline-flex items-center gap-0.5 rounded bg-sky-100 px-1 py-0.5 text-sky-700">
              Compartilhar <Share className="h-3 w-3" />
            </span>
            <span>→</span>
            <span className="rounded bg-emerald-100 px-1 py-0.5 text-emerald-700">
              Tela de Início
            </span>
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {deferredPrompt ? (
          <button
            type="button"
            onClick={handleInstallClick}
            className="flex min-h-[36px] items-center gap-1 rounded-xl bg-emerald-500 px-2.5 py-1 text-xs font-bold text-white shadow-sm active:scale-95"
          >
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span>Instalar</span>
          </button>
        ) : null}

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Fechar aviso"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-white/80 hover:text-slate-700"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
