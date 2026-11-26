import {
  FileText,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Square,
  Trash2,
} from 'lucide-react';
import { useMemo, type ChangeEvent, type RefObject } from 'react';
import type {
  FontFamilyOption,
  LineSpacingOption,
  SpeechFeedbackItem,
  TalkingKeyboardSettings,
} from '../types/speech';
import { getTextStatistics } from '../utils/swedishPhonics';
import { SoundFeedbackIndicator } from './SoundFeedbackIndicator';

interface TextEditorProps {
  text: string;
  onTextChange: (e: ChangeEvent<HTMLTextAreaElement>) => void;
  onClear: () => void;
  onUndoClear: () => void;
  canUndoClear: boolean;
  onInsertExample: () => void;
  onReadAll: () => void;
  onStopReading: () => void;
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  settings: TalkingKeyboardSettings;
  onUpdateSettings: (partial: Partial<TalkingKeyboardSettings>) => void;
  isSpeaking: boolean;
  isReadingFullText: boolean;
  isSpeechSupported: boolean;
  lastFeedback: SpeechFeedbackItem | null;
}

const FONT_CLASS_MAP: Record<FontFamilyOption, string> = {
  lexend: 'font-lexend',
  atkinson: 'font-atkinson',
  jakarta: 'font-ui',
};

const LINE_HEIGHT_CLASS_MAP: Record<LineSpacingOption, string> = {
  normal: 'leading-[1.6]',
  relaxed: 'leading-[1.9]',
};

const FONT_SIZE_CLASS_MAP: Record<number, string> = {
  16: 'text-[16px]',
  18: 'text-[18px]',
  20: 'text-[20px]',
  22: 'text-[22px]',
  24: 'text-[24px]',
  26: 'text-[26px]',
  28: 'text-[28px]',
  30: 'text-[30px]',
  32: 'text-[32px]',
  34: 'text-[34px]',
  36: 'text-[36px]',
};

export function TextEditor({
  text,
  onTextChange,
  onClear,
  onUndoClear,
  canUndoClear,
  onInsertExample,
  onReadAll,
  onStopReading,
  textareaRef,
  settings,
  onUpdateSettings,
  isSpeaking,
  isReadingFullText,
  isSpeechSupported,
  lastFeedback,
}: TextEditorProps) {
  const stats = useMemo(() => getTextStatistics(text), [text]);
  const hasText = text.trim().length > 0;

  const fontClass = FONT_CLASS_MAP[settings.fontFamily];
  const lineHeightClass = LINE_HEIGHT_CLASS_MAP[settings.lineSpacing];
  const fontSizeClass = FONT_SIZE_CLASS_MAP[settings.fontSize] ?? 'text-[22px]';

  const activeFeaturesSummary = useMemo(() => {
    if (!settings.enabled) return 'Talande tangentbord pausat';
    const parts: string[] = [];
    if (settings.letterMode === 'sound') parts.push('Bokstavsljud');
    if (settings.letterMode === 'name') parts.push('Bokstavsnamn');
    if (settings.speakWords) parts.push('Orduppläsning');
    if (settings.speakSentences) parts.push('Meningsuppläsning');
    return parts.length > 0 ? parts.join(' · ') : 'All automatisk uppläsning avstängd';
  }, [settings]);

  const adjustFontSize = (delta: number) => {
    const next = Math.min(36, Math.max(16, settings.fontSize + delta));
    onUpdateSettings({ fontSize: next });
  };

  return (
    <section
      aria-label="Skrivområde"
      className="flex min-w-0 flex-1 flex-col gap-4"
    >
      {/* Top action & live speech feedback bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white px-5 py-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:border-slate-700 dark:bg-[#111827] sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0 flex-1">
          <SoundFeedbackIndicator
            enabled={settings.enabled}
            isSpeaking={isSpeaking}
            isSupported={isSpeechSupported}
            lastFeedback={lastFeedback}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!hasText && canUndoClear && (
            <button
              type="button"
              onClick={onUndoClear}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-slate-100 dark:hover:border-slate-500 dark:hover:bg-slate-800 dark:hover:text-white dark:focus-visible:outline-sky-300"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Ångra rensning</span>
            </button>
          )}

          {!hasText && !canUndoClear && (
            <button
              type="button"
              onClick={onInsertExample}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:border-slate-300 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-slate-100 dark:hover:border-slate-500 dark:hover:bg-slate-800 dark:hover:text-white dark:focus-visible:outline-sky-300"
            >
              <FileText
                className="h-4 w-4 text-slate-500 dark:text-sky-300"
                aria-hidden="true"
              />
              <span>Exempeltext</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClear}
            disabled={text.length === 0}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-slate-100 dark:hover:border-slate-500 dark:hover:bg-slate-800 dark:hover:text-white dark:focus-visible:outline-sky-300"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Rensa text</span>
          </button>

          {isReadingFullText ? (
            <button
              type="button"
              onClick={onStopReading}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:bg-amber-300 dark:text-slate-950 dark:hover:bg-amber-200 dark:focus-visible:outline-amber-300"
            >
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>Stoppa uppläsning</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onReadAll}
              disabled={!hasText || !isSpeechSupported}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-sky-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300 dark:disabled:bg-slate-800 dark:disabled:text-slate-500 dark:focus-visible:outline-sky-300"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Läs upp allt</span>
            </button>
          )}
        </div>
      </div>

      {/* Main writing surface */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-colors focus-within:border-sky-700 focus-within:ring-2 focus-within:ring-sky-700/15 dark:border-slate-600 dark:bg-[#111827] dark:focus-within:border-sky-400 dark:focus-within:ring-sky-400/30">
        <label htmlFor="writing-canvas" className="sr-only">
          Skrivyta för talande tangentbord
        </label>
        <textarea
          ref={textareaRef}
          id="writing-canvas"
          value={text}
          onChange={onTextChange}
          spellCheck
          lang="sv"
          placeholder="Börja skriva här... Tryck på mellanslag för att höra hela ordet, eller avsluta med punkt (.), utropstecken (!) eller frågetecken (?) för att höra hela meningen."
          className={`min-h-[280px] w-full flex-1 resize-y bg-transparent p-6 text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white dark:tracking-[0.01em] dark:placeholder:text-slate-400 sm:min-h-[340px] sm:p-8 lg:min-h-[380px] lg:p-9 ${fontClass} ${fontSizeClass} ${lineHeightClass}`}
        />

        {/* Quiet unboxed metadata footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-6 py-3 text-xs text-slate-600 dark:border-slate-700 dark:bg-[#0D1420] dark:text-slate-200">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono-nums font-medium text-slate-700 dark:text-white">
              {stats.words} ord
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
              ·
            </span>
            <span className="font-mono-nums">
              {stats.characters} tecken
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
              ·
            </span>
            <span className="font-mono-nums">
              {stats.sentences} {stats.sentences === 1 ? 'mening' : 'meningar'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-slate-500 dark:text-slate-300 sm:inline">
              {activeFeaturesSummary}
            </span>

            {/* Quick text size stepper */}
            <div
              className="flex items-center gap-1"
              role="group"
              aria-label="Justera textstorlek"
            >
              <button
                type="button"
                onClick={() => adjustFontSize(-2)}
                disabled={settings.fontSize <= 16}
                aria-label="Minska textstorlek"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white dark:hover:bg-slate-700 dark:focus-visible:outline-sky-300"
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <span className="font-mono-nums min-w-[44px] text-center text-xs font-medium text-slate-700 dark:text-slate-100">
                {settings.fontSize}px
              </span>
              <button
                type="button"
                onClick={() => adjustFontSize(2)}
                disabled={settings.fontSize >= 36}
                aria-label="Öka textstorlek"
                className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white dark:hover:bg-slate-700 dark:focus-visible:outline-sky-300"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
