import { ChevronDown, Moon, RotateCcw, Sun, Volume2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { VoiceOption } from '../hooks/useSpeechSynthesis';
import {
  DEFAULT_SETTINGS,
  type FontFamilyOption,
  type LetterSpeechMode,
  type LineSpacingOption,
  type TalkingKeyboardSettings,
} from '../types/speech';
import {
  PHONEME_MAP,
  SWEDISH_ALPHABET,
  SWEDISH_SOUND_COMBINATIONS,
} from '../utils/swedishPhonics';

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: TalkingKeyboardSettings;
  onUpdateSettings: (partial: Partial<TalkingKeyboardSettings>) => void;
  sortedVoices: VoiceOption[];
  swedishVoiceCount: number;
  onTestVoice: () => void;
  onTestLetter: (letter: string) => void;
}

const LETTER_MODES: {
  value: LetterSpeechMode;
  title: string;
  description: string;
}[] = [
  {
    value: 'sound',
    title: 'Bokstavsljud',
    description: 'Ljudar ut bokstaven fonetiskt (t.ex. s → sss, b → buh)',
  },
  {
    value: 'name',
    title: 'Bokstavsnamn',
    description: 'Läser upp bokstavens namn (t.ex. A, Be, Ce, Ä)',
  },
  {
    value: 'off',
    title: 'Av',
    description: 'Ingen uppläsning för enskilda bokstäver',
  },
];

const FONT_OPTIONS: { value: FontFamilyOption; label: string; sampleClass: string }[] = [
  { value: 'lexend', label: 'Lexend (Lättläst)', sampleClass: 'font-lexend' },
  { value: 'atkinson', label: 'Atkinson Hyperlegible', sampleClass: 'font-atkinson' },
  { value: 'jakarta', label: 'Plus Jakarta Sans', sampleClass: 'font-ui' },
];

export function SettingsPanel({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  sortedVoices,
  swedishVoiceCount,
  onTestVoice,
  onTestLetter,
}: SettingsPanelProps) {
  const [showPhonicsTester, setShowPhonicsTester] = useState(false);
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isDark = settings.theme === 'dark';

  return (
    <>
      {/* Backdrop on mobile/tablet so focus stays clear */}
      <div
        className="fixed inset-0 z-40 bg-slate-900/25 backdrop-blur-[1px] dark:bg-black/65 lg:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-label="Inställningar för talande tangentbord"
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-[400px] flex-col border-l border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-[#111827] dark:shadow-2xl lg:static lg:z-auto lg:w-[376px] lg:shrink-0 lg:rounded-xl lg:border lg:shadow-[0_1px_3px_rgba(15,23,42,0.05)]"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-700">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Inställningar
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-300">
              Anpassa uppläsning och läsbarhet
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Stäng inställningar"
            className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white dark:focus-visible:outline-sky-300"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-7 overflow-y-auto px-6 py-5">
          {/* 0. Theme / High-Contrast Dark Mode toggle */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Utseende och kontrast
            </h3>
            <div className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50/80 px-3.5 py-3 dark:border-slate-600 dark:bg-[#1A2333]">
              <div className="flex min-w-0 items-start gap-2.5">
                {isDark ? (
                  <Moon
                    className="mt-0.5 h-4 w-4 shrink-0 text-sky-300"
                    aria-hidden="true"
                  />
                ) : (
                  <Sun
                    className="mt-0.5 h-4 w-4 shrink-0 text-slate-700"
                    aria-hidden="true"
                  />
                )}
                <div className="min-w-0">
                  <label
                    htmlFor="toggle-dark-mode"
                    className="block cursor-pointer text-sm font-medium text-slate-900 dark:text-white"
                  >
                    Mörkt högkontrastläge
                  </label>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {isDark
                      ? 'Aktivt — extra tydlig kontrast på mörk bakgrund.'
                      : 'Växla till mörkt tema anpassat för nedsatt syn.'}
                  </p>
                </div>
              </div>
              <button
                id="toggle-dark-mode"
                type="button"
                role="switch"
                aria-checked={isDark}
                onClick={() =>
                  onUpdateSettings({ theme: isDark ? 'light' : 'dark' })
                }
                className={`relative mt-0.5 inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:focus-visible:outline-sky-300 ${
                  isDark ? 'bg-sky-400' : 'bg-slate-300'
                }`}
              >
                <span className="sr-only">Mörkt högkontrastläge</span>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-5 w-5 rounded-full shadow-sm transition-transform duration-150 ${
                    isDark
                      ? 'translate-x-5 bg-slate-950'
                      : 'translate-x-0.5 bg-white'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-start justify-between gap-4 pt-1">
              <div className="min-w-0">
                <label
                  htmlFor="toggle-statistics"
                  className="block cursor-pointer text-sm font-medium text-slate-900 dark:text-white"
                >
                  Visa sessionens framsteg
                </label>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Visar antal skrivna ord och meningar med uppmuntrande återkoppling.
                </p>
              </div>
              <button
                id="toggle-statistics"
                type="button"
                role="switch"
                aria-checked={settings.showStatistics}
                onClick={() =>
                  onUpdateSettings({ showStatistics: !settings.showStatistics })
                }
                className={`relative mt-0.5 inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:focus-visible:outline-sky-300 ${
                  settings.showStatistics
                    ? 'bg-sky-700 dark:bg-sky-400'
                    : 'bg-slate-300 dark:bg-slate-600'
                }`}
              >
                <span className="sr-only">Visa sessionens framsteg</span>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-5 w-5 rounded-full shadow-sm transition-transform duration-150 ${
                    settings.showStatistics
                      ? 'translate-x-5 bg-white dark:bg-slate-950'
                      : 'translate-x-0.5 bg-white dark:bg-slate-100'
                  }`}
                />
              </button>
            </div>
          </div>

          <hr className="border-slate-200 dark:border-slate-700" />

          {/* 1. Letter speech mode */}
          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-slate-900 dark:text-white">
              Uppläsning av bokstäver
            </legend>
            <div className="space-y-2">
              {LETTER_MODES.map((option) => {
                const isSelected = settings.letterMode === option.value;
                return (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-3 transition-colors ${
                      isSelected
                        ? 'border-sky-700 bg-sky-50/70 dark:border-sky-400 dark:bg-sky-950/60'
                        : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#111827] dark:hover:border-slate-500 dark:hover:bg-[#1A2333]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="letter-mode"
                      value={option.value}
                      checked={isSelected}
                      onChange={() => onUpdateSettings({ letterMode: option.value })}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:accent-sky-400 dark:focus-visible:outline-sky-300"
                    />
                    <div className="min-w-0">
                      <span className="block text-sm font-medium text-slate-900 dark:text-white">
                        {option.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {option.description}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <hr className="border-slate-200 dark:border-slate-700" />

          {/* 2. Word & Sentence toggles */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Ord och meningar
            </h3>

            {/* Toggle: Speak words */}
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <label
                  htmlFor="toggle-words"
                  className="block cursor-pointer text-sm font-medium text-slate-900 dark:text-white"
                >
                  Läs upp ord
                </label>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Läser upp det senast skrivna ordet när du trycker på mellanslag.
                </p>
              </div>
              <button
                id="toggle-words"
                type="button"
                role="switch"
                aria-checked={settings.speakWords}
                onClick={() =>
                  onUpdateSettings({ speakWords: !settings.speakWords })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:focus-visible:outline-sky-300 ${
                  settings.speakWords
                    ? 'bg-sky-700 dark:bg-sky-400'
                    : 'bg-slate-300 dark:bg-slate-600'
                }`}
              >
                <span className="sr-only">Läs upp ord</span>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-5 w-5 rounded-full shadow-sm transition-transform duration-150 ${
                    settings.speakWords
                      ? 'translate-x-5 bg-white dark:bg-slate-950'
                      : 'translate-x-0.5 bg-white dark:bg-slate-100'
                  }`}
                />
              </button>
            </div>

            {/* Toggle: Speak sentences */}
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <label
                  htmlFor="toggle-sentences"
                  className="block cursor-pointer text-sm font-medium text-slate-900 dark:text-white"
                >
                  Läs upp meningar
                </label>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  Läser upp hela meningen när du avslutar med punkt, utropstecken eller frågetecken.
                </p>
              </div>
              <button
                id="toggle-sentences"
                type="button"
                role="switch"
                aria-checked={settings.speakSentences}
                onClick={() =>
                  onUpdateSettings({ speakSentences: !settings.speakSentences })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:focus-visible:outline-sky-300 ${
                  settings.speakSentences
                    ? 'bg-sky-700 dark:bg-sky-400'
                    : 'bg-slate-300 dark:bg-slate-600'
                }`}
              >
                <span className="sr-only">Läs upp meningar</span>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block h-5 w-5 rounded-full shadow-sm transition-transform duration-150 ${
                    settings.speakSentences
                      ? 'translate-x-5 bg-white dark:bg-slate-950'
                      : 'translate-x-0.5 bg-white dark:bg-slate-100'
                  }`}
                />
              </button>
            </div>
          </div>

          <hr className="border-slate-200 dark:border-slate-700" />

          {/* 3. Speech speed & voice */}
          <div className="space-y-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Röst och hastighet
            </h3>

            {/* Speed slider */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="speech-rate"
                  className="text-sm font-medium text-slate-800 dark:text-slate-100"
                >
                  Uppläsningshastighet
                </label>
                <span className="font-mono-nums text-sm font-semibold text-sky-800 dark:text-sky-300">
                  {settings.rate.toFixed(2).replace(/\.00$/, '.0')}x
                </span>
              </div>
              <input
                id="speech-rate"
                type="range"
                min={0.7}
                max={1.3}
                step={0.05}
                value={settings.rate}
                onChange={(e) =>
                  onUpdateSettings({ rate: parseFloat(e.target.value) })
                }
                className="accessible-slider w-full"
              />
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-300">
                <span>Långsam (0.7x)</span>
                <span>Normal (1.0x)</span>
                <span>Snabb (1.3x)</span>
              </div>
            </div>

            {/* Voice selector */}
            <div className="space-y-2">
              <label
                htmlFor="voice-select"
                className="block text-sm font-medium text-slate-800 dark:text-slate-100"
              >
                Svensk röst
              </label>
              <select
                id="voice-select"
                value={settings.voiceURI}
                onChange={(e) => onUpdateSettings({ voiceURI: e.target.value })}
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors focus:border-sky-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white dark:focus:border-sky-400 dark:focus-visible:outline-sky-300"
              >
                <option value="">
                  {swedishVoiceCount > 0
                    ? 'Automatisk svensk röst (sv-SE)'
                    : 'Standardröst i webbläsaren'}
                </option>
                {sortedVoices.map((opt) => (
                  <option key={opt.voice.voiceURI} value={opt.voice.voiceURI}>
                    {opt.isSwedish ? `Svenska · ${opt.voice.name}` : opt.label}
                  </option>
                ))}
              </select>
              {swedishVoiceCount === 0 && sortedVoices.length > 0 && (
                <p className="text-xs leading-relaxed text-amber-800 dark:text-amber-300">
                  Ingen inbyggd svensk röst hittades i denna webbläsare. Uppläsningen använder svenskt språkmål (sv-SE) med webbläsarens standardröst.
                </p>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onTestVoice}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white dark:hover:border-slate-500 dark:hover:bg-slate-800 dark:focus-visible:outline-sky-300"
                >
                  <Volume2
                    className="h-4 w-4 text-sky-700 dark:text-sky-300"
                    aria-hidden="true"
                  />
                  <span>Testa ljud</span>
                </button>

                <button
                  type="button"
                  aria-expanded={showPhonicsTester}
                  onClick={() => setShowPhonicsTester((prev) => !prev)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#111827] dark:text-slate-200 dark:hover:bg-[#1A2333] dark:focus-visible:outline-sky-300"
                >
                  <span>Fonetik-test (A–Ö)</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform duration-150 ${
                      showPhonicsTester ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {showPhonicsTester && (
                <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-700 dark:bg-[#090D16]">
                  <p className="mb-2.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                    Klicka på en bokstav för att höra hur{' '}
                    {settings.letterMode === 'name'
                      ? 'bokstavsnamnet'
                      : 'bokstavsljudet'}{' '}
                    låter med vald röst och hastighet:
                  </p>
                  <div className="grid grid-cols-6 gap-1.5">
                    {SWEDISH_ALPHABET.map((letter) => {
                      const entry = PHONEME_MAP[letter];
                      return (
                        <button
                          key={letter}
                          type="button"
                          onClick={() => onTestLetter(letter)}
                          title={`${letter.toUpperCase()} → "${entry.text}" (${entry.rateMultiplier}x)`}
                          className="flex min-h-[38px] flex-col items-center justify-center rounded-md border border-slate-200 bg-white px-1 py-1 text-slate-900 transition-colors hover:border-sky-600 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white dark:hover:border-sky-400 dark:hover:bg-sky-950/70 dark:focus-visible:outline-sky-300"
                        >
                          <span className="text-xs font-semibold uppercase">
                            {letter}
                          </span>
                          {settings.letterMode !== 'name' && (
                            <span className="text-[10px] text-slate-500 dark:text-slate-300">
                              {entry.text}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <p className="mt-3 mb-2 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    Svenska ljudkombinationer:
                  </p>
                  <div className="grid grid-cols-6 gap-1.5">
                    {SWEDISH_SOUND_COMBINATIONS.map((combo) => {
                      const entry = PHONEME_MAP[combo];
                      return (
                        <button
                          key={combo}
                          type="button"
                          onClick={() => onTestLetter(combo)}
                          title={`${combo} → "${entry.text}" (${entry.rateMultiplier}x)`}
                          className="flex min-h-[38px] flex-col items-center justify-center rounded-md border border-slate-200 bg-white px-1 py-1 text-slate-900 transition-colors hover:border-sky-600 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white dark:hover:border-sky-400 dark:hover:bg-sky-950/70 dark:focus-visible:outline-sky-300"
                        >
                          <span className="text-xs font-semibold">
                            {combo}
                          </span>
                          <span className="text-[10px] text-slate-500 dark:text-slate-300">
                            {entry.text}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          <hr className="border-slate-200 dark:border-slate-700" />

          {/* 4. Typography & Readability */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Text och läsbarhet
            </h3>

            <div className="space-y-2">
              <label
                htmlFor="font-family-select"
                className="block text-sm font-medium text-slate-800 dark:text-slate-100"
              >
                Typsnitt
              </label>
              <select
                id="font-family-select"
                value={settings.fontFamily}
                onChange={(e) =>
                  onUpdateSettings({
                    fontFamily: e.target.value as FontFamilyOption,
                  })
                }
                className="min-h-[42px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors focus:border-sky-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white dark:focus:border-sky-400 dark:focus-visible:outline-sky-300"
              >
                {FONT_OPTIONS.map((font) => (
                  <option key={font.value} value={font.value}>
                    {font.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="font-size-slider"
                  className="text-sm font-medium text-slate-800 dark:text-slate-100"
                >
                  Textstorlek
                </label>
                <span className="font-mono-nums text-sm font-semibold text-slate-700 dark:text-sky-300">
                  {settings.fontSize} px
                </span>
              </div>
              <div
                className="grid grid-cols-3 gap-1.5 rounded-lg bg-slate-100 p-1 dark:border dark:border-slate-700 dark:bg-[#090D16]"
                role="group"
                aria-label="Snabbval för textstorlek"
              >
                {[
                  { label: 'Liten', size: 18 },
                  { label: 'Mellan', size: 22 },
                  { label: 'Stor', size: 28 },
                ].map((preset) => {
                  const active = settings.fontSize === preset.size;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() =>
                        onUpdateSettings({ fontSize: preset.size })
                      }
                      className={`min-h-[36px] rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:focus-visible:outline-sky-300 ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-sky-400 dark:font-semibold dark:text-slate-950'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
              <input
                id="font-size-slider"
                type="range"
                min={16}
                max={36}
                step={2}
                value={settings.fontSize}
                onChange={(e) =>
                  onUpdateSettings({ fontSize: parseInt(e.target.value, 10) })
                }
                className="accessible-slider w-full"
              />
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-medium text-slate-800 dark:text-slate-100">
                Radavstånd
              </span>
              <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1 dark:border dark:border-slate-700 dark:bg-[#090D16]">
                {(
                  [
                    { value: 'normal', label: 'Normal (1.6)' },
                    { value: 'relaxed', label: 'Generöst (1.9)' },
                  ] as { value: LineSpacingOption; label: string }[]
                ).map((item) => {
                  const active = settings.lineSpacing === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() =>
                        onUpdateSettings({ lineSpacing: item.value })
                      }
                      className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:focus-visible:outline-sky-300 ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-sky-400 dark:font-semibold dark:text-slate-950'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-200 dark:hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Footer reset */}
        <div className="border-t border-slate-200 px-6 py-3.5 dark:border-slate-700">
          <button
            type="button"
            onClick={() => onUpdateSettings(DEFAULT_SETTINGS)}
            className="inline-flex min-h-[40px] items-center gap-2 text-xs font-medium text-slate-600 transition-colors hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:text-slate-200 dark:hover:text-white dark:focus-visible:outline-sky-300"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Återställ standardinställningar</span>
          </button>
        </div>
      </aside>
    </>
  );
}
