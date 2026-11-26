import { PauseCircle, Volume2 } from 'lucide-react';
import type { SpeechFeedbackItem } from '../types/speech';

interface SoundFeedbackIndicatorProps {
  enabled: boolean;
  isSpeaking: boolean;
  isSupported: boolean;
  lastFeedback: SpeechFeedbackItem | null;
}

export function SoundFeedbackIndicator({
  enabled,
  isSpeaking,
  isSupported,
  lastFeedback,
}: SoundFeedbackIndicatorProps) {
  if (!isSupported) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-2.5 text-sm text-amber-800 dark:text-amber-300"
      >
        <PauseCircle
          className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300"
          aria-hidden="true"
        />
        <span>Webbläsaren saknar stöd för talsyntes (Web Speech API).</span>
      </div>
    );
  }

  if (!enabled && !isSpeaking) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-200"
      >
        <PauseCircle
          className="h-4 w-4 shrink-0 text-slate-500 dark:text-slate-300"
          aria-hidden="true"
        />
        <span>Talande tangentbord är pausat</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-w-0 items-center gap-3 text-sm"
    >
      <div
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700 dark:border dark:border-sky-400/40 dark:bg-sky-950 dark:text-sky-300"
        aria-hidden="true"
      >
        {isSpeaking ? (
          <div className="flex h-3.5 items-end gap-[2.5px]">
            <span
              className="sound-bar h-full w-[2.5px] rounded-full bg-sky-700 dark:bg-sky-300"
              style={{ animationDelay: '0ms' }}
            />
            <span
              className="sound-bar h-full w-[2.5px] rounded-full bg-sky-700 dark:bg-sky-300"
              style={{ animationDelay: '160ms' }}
            />
            <span
              className="sound-bar h-full w-[2.5px] rounded-full bg-sky-700 dark:bg-sky-300"
              style={{ animationDelay: '320ms' }}
            />
            <span
              className="sound-bar h-full w-[2.5px] rounded-full bg-sky-700 dark:bg-sky-300"
              style={{ animationDelay: '100ms' }}
            />
          </div>
        ) : (
          <Volume2 className="h-4 w-4" />
        )}
      </div>

      {lastFeedback ? (
        <div className="flex min-w-0 items-baseline gap-1.5 truncate">
          <span className="shrink-0 font-medium text-slate-600 dark:text-slate-200">
            {lastFeedback.label}:
          </span>
          <span className="truncate font-semibold text-slate-900 dark:text-white">
            ”{lastFeedback.spokenDisplay}”
          </span>
        </div>
      ) : (
        <span className="truncate text-slate-600 dark:text-slate-200">
          Redo — börja skriva för att höra bokstäver, ord eller meningar
        </span>
      )}
    </div>
  );
}
