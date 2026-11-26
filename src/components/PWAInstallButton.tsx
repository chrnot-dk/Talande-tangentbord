import { Download, Share, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    if (!showIOSGuide) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowIOSGuide(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showIOSGuide]);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-sky-700 px-3.5 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300 dark:focus-visible:outline-sky-300"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span className="hidden md:inline">Installera app</span>
        <span className="md:hidden">Installera</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white dark:hover:bg-slate-800 dark:focus-visible:outline-sky-300"
        >
          <Download className="h-4 w-4 text-sky-700 dark:text-sky-300" aria-hidden="true" />
          <span className="hidden md:inline">Installera på iOS</span>
          <span className="md:hidden">Installera</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px] dark:bg-black/70"
          >
            <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-600 dark:bg-[#111827]">
              <div className="flex items-start justify-between gap-4">
                <h3
                  id="ios-install-title"
                  className="text-base font-semibold text-slate-900 dark:text-white"
                >
                  Installera på iPhone eller iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Stäng"
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-nums font-semibold text-sky-700 dark:text-sky-300">
                    1.
                  </span>
                  <span>
                    Tryck på knappen{' '}
                    <strong className="inline-flex items-center gap-1 font-semibold text-slate-900 dark:text-white">
                      Dela <Share className="h-3.5 w-3.5" aria-hidden="true" />
                    </strong>{' '}
                    i Safaris verktygsfält.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono-nums font-semibold text-sky-700 dark:text-sky-300">
                    2.
                  </span>
                  <span>
                    Bläddra ned och tryck på{' '}
                    <strong className="font-semibold text-slate-900 dark:text-white">
                      Lägg till på hemskärmen
                    </strong>
                    .
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 min-h-[42px] w-full rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300 dark:focus-visible:outline-sky-300"
              >
                Jag förstår
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
