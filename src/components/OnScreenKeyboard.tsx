import { ArrowBigUp, CornerDownLeft, Delete, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

interface OnScreenKeyboardProps {
  onInsertChar: (char: string) => void;
  onBackspace: () => void;
  disabled?: boolean;
}

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u', 'y', 'å', 'ä', 'ö']);

const ROW_1 = ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', 'å'];
const ROW_2 = ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ö', 'ä'];
const ROW_3 = ['z', 'x', 'c', 'v', 'b', 'n', 'm'];
const PUNCTUATION_KEYS = ['.', ',', '!', '?'];

export function OnScreenKeyboard({
  onInsertChar,
  onBackspace,
  disabled = false,
}: OnScreenKeyboardProps) {
  const [isUppercase, setIsUppercase] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(true);

  const handleLetterClick = (lowerLetter: string) => {
    const charToInsert = isUppercase
      ? lowerLetter.toUpperCase()
      : lowerLetter;
    onInsertChar(charToInsert);
    if (isUppercase) {
      setIsUppercase(false);
    }
  };

  const renderLetterKey = (lowerLetter: string) => {
    const isVowel = VOWELS.has(lowerLetter);
    const displayChar = isUppercase ? lowerLetter.toUpperCase() : lowerLetter;

    const colorClasses = isVowel
      ? 'border-rose-300 bg-rose-50 text-rose-950 hover:border-rose-400 hover:bg-rose-100 active:bg-rose-200 dark:border-rose-400 dark:bg-rose-950/75 dark:text-rose-50 dark:hover:border-rose-300 dark:hover:bg-rose-900/90'
      : 'border-sky-300 bg-sky-50 text-sky-950 hover:border-sky-400 hover:bg-sky-100 active:bg-sky-200 dark:border-sky-400 dark:bg-sky-950/75 dark:text-sky-50 dark:hover:border-sky-300 dark:hover:bg-sky-900/90';

    return (
      <button
        key={lowerLetter}
        type="button"
        disabled={disabled}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => handleLetterClick(lowerLetter)}
        aria-label={`${displayChar}, ${isVowel ? 'vokal' : 'konsonant'}`}
        className={`flex min-h-[46px] flex-1 items-center justify-center rounded-lg border text-base font-semibold transition-transform duration-75 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:focus-visible:outline-sky-300 sm:min-h-[52px] sm:text-lg ${colorClasses}`}
      >
        {displayChar}
      </button>
    );
  };

  return (
    <section
      aria-label="Skärmtangentbord"
      className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:border-slate-700 dark:bg-[#111827] sm:p-4"
    >
      {/* Header & color legend */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-xs">
          <span className="font-semibold text-slate-900 dark:text-white">
            Skärmtangentbord
          </span>
          <div className="flex items-center gap-3 text-slate-700 dark:text-slate-200">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-3.5 w-3.5 rounded border border-rose-400 bg-rose-100 dark:border-rose-400 dark:bg-rose-900"
                aria-hidden="true"
              />
              <span>Vokaler</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-3.5 w-3.5 rounded border border-sky-400 bg-sky-100 dark:border-sky-400 dark:bg-sky-900"
                aria-hidden="true"
              />
              <span>Konsonanter</span>
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsCollapsed((prev) => !prev)}
          aria-expanded={!isCollapsed}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-slate-100 dark:hover:bg-slate-800 dark:focus-visible:outline-sky-300"
        >
          {isCollapsed ? (
            <>
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Visa tangentbord</span>
            </>
          ) : (
            <>
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dölj</span>
            </>
          )}
        </button>
      </div>

      {!isCollapsed && (
        <div className="mt-3.5 flex flex-col gap-1.5 sm:gap-2">
          {/* Row 1: q - å */}
          <div className="flex gap-1 sm:gap-1.5">
            {ROW_1.map(renderLetterKey)}
          </div>

          {/* Row 2: a - ä */}
          <div className="flex gap-1 sm:gap-1.5">
            {ROW_2.map(renderLetterKey)}
          </div>

          {/* Row 3: Shift + z - m + Backspace */}
          <div className="flex gap-1 sm:gap-1.5">
            <button
              type="button"
              disabled={disabled}
              aria-pressed={isUppercase}
              aria-label={isUppercase ? 'Stora bokstäver aktiverade' : 'Växla till stor bokstav'}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setIsUppercase((prev) => !prev)}
              className={`flex min-h-[46px] min-w-[46px] items-center justify-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:focus-visible:outline-sky-300 sm:min-h-[52px] sm:min-w-[74px] ${
                isUppercase
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-300 dark:bg-sky-400 dark:text-slate-950'
                  : 'border-slate-300 bg-slate-100 text-slate-800 hover:bg-slate-200 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white dark:hover:bg-slate-800'
              }`}
            >
              <ArrowBigUp
                className={`h-4 w-4 ${isUppercase ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">Skift</span>
            </button>

            {ROW_3.map(renderLetterKey)}

            <button
              type="button"
              disabled={disabled}
              aria-label="Sudda föregående tecken"
              onMouseDown={(e) => e.preventDefault()}
              onClick={onBackspace}
              className="flex min-h-[46px] min-w-[46px] items-center justify-center gap-1 rounded-lg border border-slate-300 bg-slate-100 px-2.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-200 active:bg-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white dark:hover:bg-slate-800 dark:focus-visible:outline-sky-300 sm:min-h-[52px] sm:min-w-[74px]"
            >
              <Delete className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Sudda</span>
            </button>
          </div>

          {/* Row 4: Space, Punctuation (. , ! ?), Enter */}
          <div className="flex gap-1 sm:gap-1.5">
            <button
              type="button"
              disabled={disabled}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onInsertChar(' ')}
              aria-label="Mellanslag"
              className="flex min-h-[46px] flex-[4] items-center justify-center rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 active:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white dark:hover:bg-slate-800 dark:focus-visible:outline-sky-300 sm:min-h-[50px]"
            >
              Mellanslag
            </button>

            {PUNCTUATION_KEYS.map((punct) => (
              <button
                key={punct}
                type="button"
                disabled={disabled}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onInsertChar(punct)}
                aria-label={`Skiljetecken ${punct}`}
                className="flex min-h-[46px] min-w-[40px] flex-1 items-center justify-center rounded-lg border border-slate-300 bg-slate-50 text-base font-semibold text-slate-900 transition-colors hover:bg-slate-100 active:bg-slate-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white dark:hover:bg-slate-800 dark:focus-visible:outline-sky-300 sm:min-h-[50px]"
              >
                {punct}
              </button>
            ))}

            <button
              type="button"
              disabled={disabled}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onInsertChar('\n')}
              aria-label="Ny rad"
              className="flex min-h-[46px] flex-[1.5] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-slate-100 px-3 text-xs font-semibold text-slate-800 whitespace-nowrap transition-colors hover:bg-slate-200 active:bg-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white dark:hover:bg-slate-800 dark:focus-visible:outline-sky-300 sm:min-h-[50px]"
            >
              <CornerDownLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Ny rad</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
