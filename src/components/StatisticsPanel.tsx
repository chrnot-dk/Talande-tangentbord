import {
  Award,
  Eye,
  EyeOff,
  FileText,
  MessageSquareText,
  RotateCcw,
} from 'lucide-react';

interface StatisticsPanelProps {
  wordsCount: number;
  sentencesCount: number;
  isVisible: boolean;
  onToggleVisibility: () => void;
  onResetSession: () => void;
}

function getEncouragingMessage(words: number, sentences: number): string {
  if (words === 0 && sentences === 0) {
    return 'Redo att börja skriva — varje bokstav och ord är ett steg framåt.';
  }
  if (words >= 30 || sentences >= 5) {
    return 'Imponerande insats! Du har skrivit en hel del under den här sessionen.';
  }
  if (words >= 15 || sentences >= 3) {
    return 'Härligt flyt! Du gör fina framsteg i ditt skrivande idag.';
  }
  if (sentences >= 1) {
    return 'Snyggt jobbat! Du har redan fått ihop en hel mening.';
  }
  return 'Bra start! Fortsätt skriva i din egen lugna takt.';
}

export function StatisticsPanel({
  wordsCount,
  sentencesCount,
  isVisible,
  onToggleVisibility,
  onResetSession,
}: StatisticsPanelProps) {
  const encouragement = getEncouragingMessage(wordsCount, sentencesCount);
  const hasProgress = wordsCount > 0 || sentencesCount > 0;

  if (!isVisible) {
    return (
      <section
        aria-label="Statistik för nuvarande session"
        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-slate-700 dark:bg-[#111827] sm:px-5"
      >
        <span className="text-xs font-semibold text-slate-900 dark:text-white">
          Sessionens framsteg
        </span>
        <button
          type="button"
          onClick={onToggleVisibility}
          aria-expanded={false}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-slate-100 dark:hover:bg-slate-800 dark:focus-visible:outline-sky-300"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Visa statistik</span>
        </button>
      </section>
    );
  }

  return (
    <section
      aria-label="Statistik för nuvarande session"
      className="rounded-xl border border-slate-200 bg-white px-5 py-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-slate-700 dark:bg-[#111827]"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Encouraging feedback */}
        <div className="flex min-w-0 items-start gap-3">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:border dark:border-emerald-400/40 dark:bg-emerald-950/70 dark:text-emerald-300"
            aria-hidden="true"
          >
            <Award className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Sessionens framsteg
            </h2>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-200">
              {encouragement}
            </p>
          </div>
        </div>

        {/* Right: Words & Sentences counters + Reset & Hide controls */}
        <div className="flex flex-wrap items-center gap-4 sm:gap-5 shrink-0">
          <div className="flex items-center gap-2.5">
            <FileText
              className="h-4 w-4 shrink-0 text-sky-700 dark:text-sky-300"
              aria-hidden="true"
            />
            <div>
              <div className="font-mono-nums text-xl font-bold leading-none text-slate-900 dark:text-white">
                {wordsCount}
              </div>
              <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                Skrivna ord
              </div>
            </div>
          </div>

          <div
            className="h-8 w-px bg-slate-200 dark:bg-slate-700"
            aria-hidden="true"
          />

          <div className="flex items-center gap-2.5">
            <MessageSquareText
              className="h-4 w-4 shrink-0 text-sky-700 dark:text-sky-300"
              aria-hidden="true"
            />
            <div>
              <div className="font-mono-nums text-xl font-bold leading-none text-slate-900 dark:text-white">
                {sentencesCount}
              </div>
              <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                {sentencesCount === 1 ? 'Skriven mening' : 'Skrivna meningar'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasProgress && (
              <button
                type="button"
                onClick={onResetSession}
                title="Nollställ sessionsräknaren"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white dark:focus-visible:outline-sky-300"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Nollställ</span>
              </button>
            )}

            <button
              type="button"
              onClick={onToggleVisibility}
              aria-expanded={true}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-slate-100 dark:hover:bg-slate-800 dark:focus-visible:outline-sky-300"
            >
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dölj</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
