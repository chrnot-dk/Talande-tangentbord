import { Settings, Volume2, VolumeX } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OnScreenKeyboard } from './components/OnScreenKeyboard';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SettingsPanel } from './components/SettingsPanel';
import { StatisticsPanel } from './components/StatisticsPanel';
import { TextEditor } from './components/TextEditor';
import { useSpeechSynthesis } from './hooks/useSpeechSynthesis';
import {
  DEFAULT_SETTINGS,
  type SpeechFeedbackItem,
  type TalkingKeyboardSettings,
} from './types/speech';
import {
  extractCompletedSentenceBeforeCursor,
  extractLastWordBeforeCursor,
  getCharacterSpeechSpec,
  getSpeechSpecAtCursor,
  getTextStatistics,
  splitTextIntoReadableChunks,
} from './utils/swedishPhonics';

const STORAGE_KEY = 'talande-tangentbord-settings-v1';
const DRAFT_STORAGE_KEY = 'talande-tangentbord-draft-v1';

const EXAMPLE_SWEDISH_TEXT =
  'Hej! Jag skriver på mitt talande tangentbord. När jag trycker på mellanslag hör jag ordet, och när jag sätter punkt hör jag hela meningen.';

function loadStoredSettings(): TalkingKeyboardSettings {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<TalkingKeyboardSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed, showStatistics: false };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadStoredDraft(): string {
  try {
    return window.localStorage.getItem(DRAFT_STORAGE_KEY) ?? '';
  } catch {
    return '';
  }
}

interface SessionStatsState {
  committedWords: number;
  committedSentences: number;
  draftPeakWords: number;
  draftPeakSentences: number;
  baselineWords: number;
  baselineSentences: number;
}

interface ClearedBackupState {
  text: string;
  sessionStats: SessionStatsState;
}

export default function App() {
  const [text, setText] = useState(loadStoredDraft);
  const [clearedBackup, setClearedBackup] = useState<ClearedBackupState | null>(
    null
  );
  const [sessionStats, setSessionStats] = useState<SessionStatsState>(() => {
    const initial = getTextStatistics(loadStoredDraft());
    return {
      committedWords: 0,
      committedSentences: 0,
      draftPeakWords: 0,
      draftPeakSentences: 0,
      baselineWords: initial.words,
      baselineSentences: initial.sentences,
    };
  });
  const [settings, setSettings] = useState<TalkingKeyboardSettings>(
    loadStoredSettings
  );
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<SpeechFeedbackItem | null>(
    null
  );

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const feedbackIdRef = useRef(0);

  const {
    isSupported,
    sortedVoices,
    swedishVoices,
    isSpeaking,
    isReadingFullText,
    speakImmediate,
    speakSequence,
    stop,
  } = useSpeechSynthesis({
    rate: settings.rate,
    voiceURI: settings.voiceURI,
  });

  useLayoutEffect(() => {
    const isDark = settings.theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isDark ? '#090D16' : '#0369A1');
    }
  }, [settings.theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota or private mode errors
    }
  }, [settings]);

  useEffect(() => {
    try {
      window.localStorage.setItem(DRAFT_STORAGE_KEY, text);
    } catch {
      // Ignore storage quota or private mode errors
    }
  }, [text]);

  const recordFeedback = useCallback(
    (kind: SpeechFeedbackItem['kind'], label: string, spokenDisplay: string) => {
      feedbackIdRef.current += 1;
      setLastFeedback({
        id: feedbackIdRef.current,
        kind,
        label,
        spokenDisplay,
        timestamp: Date.now(),
      });
    },
    []
  );

  const updateSessionStatsFromText = useCallback((nextText: string) => {
    const next = getTextStatistics(nextText);
    setSessionStats((prev) => {
      const baselineWords = Math.min(prev.baselineWords, next.words);
      const baselineSentences = Math.min(
        prev.baselineSentences,
        next.sentences
      );
      const draftWords = Math.max(0, next.words - baselineWords);
      const draftSentences = Math.max(0, next.sentences - baselineSentences);

      return {
        ...prev,
        baselineWords,
        baselineSentences,
        draftPeakWords: Math.max(prev.draftPeakWords, draftWords),
        draftPeakSentences: Math.max(prev.draftPeakSentences, draftSentences),
      };
    });
  }, []);

  const updateSettings = useCallback(
    (partial: Partial<TalkingKeyboardSettings>) => {
      setSettings((prev) => {
        const next = { ...prev, ...partial };
        if (partial.enabled === false) {
          stop();
        }
        return next;
      });
    },
    [stop]
  );

  const handleToggleMaster = useCallback(() => {
    setSettings((prev) => {
      const nextEnabled = !prev.enabled;
      if (!nextEnabled) {
        stop();
      }
      return { ...prev, enabled: nextEnabled };
    });
  }, [stop]);

  const speakForInsertedChar = useCallback(
    (newText: string, cursorPos: number, insertedChar: string) => {
      if (!settings.enabled || !isSupported) {
        return;
      }

      // 1. Sentence ending (. ! ?) takes highest priority
      if (
        (insertedChar === '.' ||
          insertedChar === '!' ||
          insertedChar === '?') &&
        settings.speakSentences
      ) {
        const sentence = extractCompletedSentenceBeforeCursor(
          newText,
          cursorPos
        );
        if (sentence) {
          speakImmediate(sentence);
          recordFeedback('sentence', 'Mening', sentence);
          return;
        }
      }

      // 2. Word completion on Space or Enter
      if (
        (insertedChar === ' ' || insertedChar === '\n') &&
        settings.speakWords
      ) {
        const word = extractLastWordBeforeCursor(
          newText,
          cursorPos - 1,
          settings.speakSentences
        );
        if (word) {
          speakImmediate(word);
          recordFeedback('word', 'Ord', word);
          return;
        }
      }

      // 3. Individual letter, digit, or Swedish sound combination (sj, sk, stj, tj, kj, ng)
      if (settings.letterMode !== 'off') {
        const speechSpec = getSpeechSpecAtCursor(
          newText,
          cursorPos,
          settings.letterMode
        );
        if (speechSpec) {
          speakImmediate(speechSpec.text, {
            rateMultiplier: speechSpec.rateMultiplier,
          });
          const displayValue =
            settings.letterMode === 'sound'
              ? speechSpec.matchedToken.length > 1
                ? `${speechSpec.text} (${speechSpec.matchedToken})`
                : speechSpec.text
              : insertedChar;
          recordFeedback(
            'letter',
            settings.letterMode === 'sound' ? 'Ljud' : 'Bokstav',
            displayValue
          );
        }
      }
    },
    [
      settings.enabled,
      settings.speakSentences,
      settings.speakWords,
      settings.letterMode,
      isSupported,
      speakImmediate,
      recordFeedback,
    ]
  );

  const handleTextChange = useCallback(
    (e: ChangeEvent<HTMLTextAreaElement>) => {
      const newText = e.target.value;
      const cursorPos = e.target.selectionStart ?? newText.length;
      const prevText = text;

      setText(newText);
      updateSessionStatsFromText(newText);
      if (newText.length > 0 && clearedBackup !== null) {
        setClearedBackup(null);
      }

      // Detect single-character insertion at the cursor (avoids Backspace/Delete)
      if (newText.length === prevText.length + 1 && cursorPos > 0) {
        const insertedChar = newText.charAt(cursorPos - 1);
        speakForInsertedChar(newText, cursorPos, insertedChar);
      }
    },
    [text, clearedBackup, speakForInsertedChar, updateSessionStatsFromText]
  );

  const handleInsertChar = useCallback(
    (char: string) => {
      const textarea = textareaRef.current;
      const start = textarea?.selectionStart ?? text.length;
      const end = textarea?.selectionEnd ?? text.length;

      const newText = text.slice(0, start) + char + text.slice(end);
      const nextCursorPos = start + char.length;

      setText(newText);
      updateSessionStatsFromText(newText);
      if (newText.length > 0 && clearedBackup !== null) {
        setClearedBackup(null);
      }

      speakForInsertedChar(newText, nextCursorPos, char);

      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.focus();
          textareaRef.current.setSelectionRange(nextCursorPos, nextCursorPos);
        }
      });
    },
    [text, clearedBackup, speakForInsertedChar, updateSessionStatsFromText]
  );

  const handleBackspace = useCallback(() => {
    const textarea = textareaRef.current;
    const start = textarea?.selectionStart ?? text.length;
    const end = textarea?.selectionEnd ?? text.length;

    if (start === 0 && end === 0) return;

    let newText: string;
    let nextCursorPos: number;

    if (start !== end) {
      newText = text.slice(0, start) + text.slice(end);
      nextCursorPos = start;
    } else {
      newText = text.slice(0, start - 1) + text.slice(end);
      nextCursorPos = start - 1;
    }

    setText(newText);
    updateSessionStatsFromText(newText);
    requestAnimationFrame(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(nextCursorPos, nextCursorPos);
      }
    });
  }, [text, updateSessionStatsFromText]);

  const handleClearText = useCallback(() => {
    stop();
    if (text.trim().length > 0) {
      setClearedBackup({ text, sessionStats });
    }
    setSessionStats((prev) => ({
      committedWords: prev.committedWords + prev.draftPeakWords,
      committedSentences: prev.committedSentences + prev.draftPeakSentences,
      draftPeakWords: 0,
      draftPeakSentences: 0,
      baselineWords: 0,
      baselineSentences: 0,
    }));
    setText('');
    setLastFeedback(null);
    textareaRef.current?.focus();
  }, [stop, text, sessionStats]);

  const handleUndoClear = useCallback(() => {
    if (clearedBackup === null) return;
    setText(clearedBackup.text);
    setSessionStats(clearedBackup.sessionStats);
    setClearedBackup(null);
    textareaRef.current?.focus();
  }, [clearedBackup]);

  const handleInsertExample = useCallback(() => {
    const exampleStats = getTextStatistics(EXAMPLE_SWEDISH_TEXT);
    setText(EXAMPLE_SWEDISH_TEXT);
    setSessionStats((prev) => ({
      committedWords: prev.committedWords + prev.draftPeakWords,
      committedSentences: prev.committedSentences + prev.draftPeakSentences,
      draftPeakWords: 0,
      draftPeakSentences: 0,
      baselineWords: exampleStats.words,
      baselineSentences: exampleStats.sentences,
    }));
    setClearedBackup(null);
    textareaRef.current?.focus();
  }, []);

  const handleResetSessionStats = useCallback(() => {
    const current = getTextStatistics(text);
    setSessionStats({
      committedWords: 0,
      committedSentences: 0,
      draftPeakWords: 0,
      draftPeakSentences: 0,
      baselineWords: current.words,
      baselineSentences: current.sentences,
    });
  }, [text]);

  const handleReadAll = useCallback(() => {
    const chunks = splitTextIntoReadableChunks(text);
    if (chunks.length === 0) return;

    speakSequence(chunks, (chunk) => {
      recordFeedback('full', 'Läser upp', chunk);
    });
  }, [text, speakSequence, recordFeedback]);

  const handleTestVoice = useCallback(() => {
    const sample = 'Hej! Så här låter rösten när du skriver.';
    speakImmediate(sample);
    recordFeedback('test', 'Röstprov', sample);
  }, [speakImmediate, recordFeedback]);

  const handleTestLetter = useCallback(
    (token: string) => {
      const mode =
        token.length > 1 || settings.letterMode === 'off'
          ? 'sound'
          : settings.letterMode;
      const spec = getCharacterSpeechSpec(token, mode);
      if (!spec) return;
      speakImmediate(spec.text, { rateMultiplier: spec.rateMultiplier });
      recordFeedback(
        'letter',
        mode === 'sound' ? 'Ljud' : 'Bokstav',
        mode === 'sound'
          ? token.length > 1
            ? `${spec.text} (${token})`
            : spec.text
          : token.toUpperCase()
      );
    },
    [settings.letterMode, speakImmediate, recordFeedback]
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F6F8FA] text-slate-900 dark:bg-[#090D16] dark:text-slate-50">
      {/* Top Workspace Toolbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs dark:border-slate-700 dark:bg-[#111827]/95">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          {/* Brand Wordmark */}
          <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-700 text-white dark:bg-sky-400 dark:text-slate-950"
              aria-hidden="true"
            >
              <Volume2 className="h-5 w-5" />
            </div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl">
              Talande tangentbord
            </h1>
          </div>

          {/* Primary Controls: Install, Master Switch & Gear Settings */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <PWAInstallButton />

            <button
              type="button"
              role="switch"
              aria-checked={settings.enabled}
              onClick={handleToggleMaster}
              className={`inline-flex min-h-[42px] items-center gap-2.5 rounded-lg border px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:focus-visible:outline-sky-300 ${
                settings.enabled
                  ? 'border-sky-200 bg-sky-50 text-sky-900 hover:bg-sky-100/80 dark:border-sky-400 dark:bg-sky-950/70 dark:text-sky-200 dark:hover:bg-sky-900/80'
                  : 'border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200/70 dark:border-slate-600 dark:bg-[#1A2333] dark:text-slate-200 dark:hover:bg-slate-800'
              }`}
            >
              {settings.enabled ? (
                <Volume2
                  className="h-4 w-4 text-sky-700 dark:text-sky-300"
                  aria-hidden="true"
                />
              ) : (
                <VolumeX
                  className="h-4 w-4 text-slate-500 dark:text-slate-300"
                  aria-hidden="true"
                />
              )}
              <span className="hidden sm:inline">Talande tangentbord:</span>
              <span className="font-semibold">
                {settings.enabled ? 'På' : 'Pausat'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsSettingsOpen((prev) => !prev)}
              aria-expanded={isSettingsOpen}
              aria-label="Öppna inställningar"
              className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700 dark:focus-visible:outline-sky-300 ${
                isSettingsOpen
                  ? 'border-slate-900 bg-slate-900 text-white dark:border-sky-300 dark:bg-sky-400 dark:text-slate-950'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white dark:hover:border-slate-500 dark:hover:bg-slate-800'
              }`}
            >
              <Settings className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Inställningar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto flex w-full max-w-[1280px] flex-1 flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start lg:px-8 lg:py-8">
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <TextEditor
            text={text}
            onTextChange={handleTextChange}
            onClear={handleClearText}
            onUndoClear={handleUndoClear}
            canUndoClear={clearedBackup !== null}
            onInsertExample={handleInsertExample}
            onReadAll={handleReadAll}
            onStopReading={stop}
            textareaRef={textareaRef}
            settings={settings}
            onUpdateSettings={updateSettings}
            isSpeaking={isSpeaking}
            isReadingFullText={isReadingFullText}
            isSpeechSupported={isSupported}
            lastFeedback={lastFeedback}
          />

          <OnScreenKeyboard
            onInsertChar={handleInsertChar}
            onBackspace={handleBackspace}
          />

          <StatisticsPanel
            wordsCount={
              sessionStats.committedWords + sessionStats.draftPeakWords
            }
            sentencesCount={
              sessionStats.committedSentences + sessionStats.draftPeakSentences
            }
            isVisible={settings.showStatistics}
            onToggleVisibility={() =>
              updateSettings({ showStatistics: !settings.showStatistics })
            }
            onResetSession={handleResetSessionStats}
          />

          {/* Calm keyboard guide */}
          <p className="px-1 text-xs text-slate-500 dark:text-slate-300">
            Tips: Skriv bokstäver för direkt ljudstöd · Tryck på{' '}
            <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-sans text-[11px] font-medium text-slate-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white">
              Mellanslag
            </kbd>{' '}
            för att höra hela ordet · Avsluta med{' '}
            <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-sans text-[11px] font-medium text-slate-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white">
              .
            </kbd>{' '}
            <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-sans text-[11px] font-medium text-slate-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white">
              !
            </kbd>{' '}
            <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-sans text-[11px] font-medium text-slate-700 dark:border-slate-600 dark:bg-[#1A2333] dark:text-white">
              ?
            </kbd>{' '}
            för att höra hela meningen.
          </p>
        </div>

        <SettingsPanel
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          settings={settings}
          onUpdateSettings={updateSettings}
          sortedVoices={sortedVoices}
          swedishVoiceCount={swedishVoices.length}
          onTestVoice={handleTestVoice}
          onTestLetter={handleTestLetter}
        />
      </main>

      <OfflineIndicator />
    </div>
  );
}
