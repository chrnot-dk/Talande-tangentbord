export type LetterSpeechMode = 'sound' | 'name' | 'off';

export type FontFamilyOption = 'lexend' | 'atkinson' | 'jakarta';

export type LineSpacingOption = 'normal' | 'relaxed';

export type ThemeMode = 'light' | 'dark';

export type FeedbackKind = 'letter' | 'word' | 'sentence' | 'full' | 'test';

export interface SpeechFeedbackItem {
  id: number;
  kind: FeedbackKind;
  label: string;
  spokenDisplay: string;
  timestamp: number;
}

export interface TalkingKeyboardSettings {
  enabled: boolean;
  letterMode: LetterSpeechMode;
  speakWords: boolean;
  speakSentences: boolean;
  rate: number;
  voiceURI: string;
  fontSize: number;
  fontFamily: FontFamilyOption;
  lineSpacing: LineSpacingOption;
  theme: ThemeMode;
  showStatistics: boolean;
}

export const DEFAULT_SETTINGS: TalkingKeyboardSettings = {
  enabled: true,
  letterMode: 'name',
  speakWords: true,
  speakSentences: true,
  rate: 1.0,
  voiceURI: '',
  fontSize: 22,
  fontFamily: 'lexend',
  lineSpacing: 'relaxed',
  theme: 'light',
  showStatistics: false,
};
