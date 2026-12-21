type WebkitDocument = Document & {
  webkitFullscreenEnabled?: boolean;
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

type WebkitElement = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

function getDoc(): WebkitDocument | null {
  return typeof document === 'undefined' ? null : (document as WebkitDocument);
}

export function isFullscreenSupported(): boolean {
  const doc = getDoc();
  if (!doc) return false;
  const root = doc.documentElement as WebkitElement;
  const canRequest =
    typeof root.requestFullscreen === 'function' ||
    typeof root.webkitRequestFullscreen === 'function';
  if (!canRequest) return false;
  if (typeof doc.fullscreenEnabled === 'boolean') {
    return doc.fullscreenEnabled || Boolean(doc.webkitFullscreenEnabled);
  }
  if (typeof doc.webkitFullscreenEnabled === 'boolean') {
    return doc.webkitFullscreenEnabled;
  }
  return true;
}

export function isFullscreenActive(): boolean {
  const doc = getDoc();
  if (!doc) return false;
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

export async function enterFullscreen(element?: HTMLElement): Promise<boolean> {
  const doc = getDoc();
  if (!doc || !isFullscreenSupported()) return false;
  if (isFullscreenActive()) return true;

  const target = (element ?? doc.documentElement) as WebkitElement;
  try {
    if (typeof target.requestFullscreen === 'function') {
      await target.requestFullscreen({ navigationUI: 'hide' } as FullscreenOptions);
      return true;
    }
    if (typeof target.webkitRequestFullscreen === 'function') {
      await target.webkitRequestFullscreen();
      return true;
    }
  } catch {
    // Falha silenciosa em navegadores sem suporte ou se gesto expirar
  }
  return false;
}

export async function exitFullscreen(): Promise<boolean> {
  const doc = getDoc();
  if (!doc || !isFullscreenActive()) return false;

  try {
    if (typeof doc.exitFullscreen === 'function') {
      await doc.exitFullscreen();
      return true;
    }
    if (typeof doc.webkitExitFullscreen === 'function') {
      await doc.webkitExitFullscreen();
      return true;
    }
  } catch {
    // Falha silenciosa
  }
  return false;
}

export async function toggleFullscreen(element?: HTMLElement): Promise<boolean> {
  if (isFullscreenActive()) {
    await exitFullscreen();
    return false;
  }
  return enterFullscreen(element);
}

export function subscribeFullscreenChange(callback: (isActive: boolean) => void): () => void {
  const doc = getDoc();
  if (!doc) return () => undefined;

  const handler = () => {
    callback(isFullscreenActive());
  };

  doc.addEventListener('fullscreenchange', handler);
  doc.addEventListener('webkitfullscreenchange', handler);
  return () => {
    doc.removeEventListener('fullscreenchange', handler);
    doc.removeEventListener('webkitfullscreenchange', handler);
  };
}
