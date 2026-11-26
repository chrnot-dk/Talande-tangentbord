import type { LetterSpeechMode } from '../types/speech';

/**
 * Swedish letter names ("bokstavsnamn") mapped explicitly so TTS pronounces
 * each letter clearly by name rather than guessing single-character tokens.
 */
const SWEDISH_LETTER_NAMES: Record<string, string> = {
  a: 'a',
  b: 'be',
  c: 'ce',
  d: 'de',
  e: 'e',
  f: 'eff',
  g: 'ge',
  h: 'hå',
  i: 'i',
  j: 'ji',
  k: 'kå',
  l: 'ell',
  m: 'emm',
  n: 'enn',
  o: 'o',
  p: 'pe',
  q: 'ku',
  r: 'ärr',
  s: 'ess',
  t: 'te',
  u: 'u',
  v: 've',
  w: 'dubbel-ve',
  x: 'eks',
  y: 'y',
  z: 'zäta',
  å: 'å',
  ä: 'ä',
  ö: 'ö',
  é: 'e',
  è: 'e',
  ü: 'y',
};

export interface PhonemeEntry {
  text: string;
  rateMultiplier: number;
}

/**
 * Fonetisk mappningstabell för svenska (A–Ö) i läget "Bokstavsljud".
 * Multiplicerar användarens valda bas-hastighet med rateMultiplier.
 */
export const PHONEME_MAP: Record<string, PhonemeEntry> = {
  // Vokaler (uttalas rent som korta/tydliga vokalljud)
  a: { text: 'a', rateMultiplier: 1.0 },
  e: { text: 'e', rateMultiplier: 1.0 },
  i: { text: 'i', rateMultiplier: 1.0 },
  o: { text: 'o', rateMultiplier: 1.0 },
  u: { text: 'u', rateMultiplier: 1.0 },
  y: { text: 'y', rateMultiplier: 1.0 },
  å: { text: 'å', rateMultiplier: 1.0 },
  ä: { text: 'ä', rateMultiplier: 1.0 },
  ö: { text: 'ö', rateMultiplier: 1.0 },

  // Hållbara konsonanter (frikativor, nasaler, likvidor - dras ut så talsyntesen inte säger bokstavsnamnet)
  f: { text: 'fff', rateMultiplier: 0.95 },
  h: { text: 'hah', rateMultiplier: 1.2 },
  j: { text: 'jjj', rateMultiplier: 1.0 },
  l: { text: 'lll', rateMultiplier: 0.95 },
  m: { text: 'mmm', rateMultiplier: 0.95 },
  n: { text: 'nnn', rateMultiplier: 0.95 },
  r: { text: 'rrr', rateMultiplier: 0.95 },
  s: { text: 'sss', rateMultiplier: 0.95 },
  v: { text: 'vvv', rateMultiplier: 0.95 },
  z: { text: 'sss', rateMultiplier: 0.95 },

  // Klusiler & kortare konsonanter (snärtigt neutralt vokalstöd + högre hastighet)
  b: { text: 'buh', rateMultiplier: 1.25 },
  c: { text: 'kuh', rateMultiplier: 1.25 },
  d: { text: 'duh', rateMultiplier: 1.25 },
  g: { text: 'guh', rateMultiplier: 1.25 },
  k: { text: 'kuh', rateMultiplier: 1.25 },
  p: { text: 'puh', rateMultiplier: 1.25 },
  q: { text: 'kuh', rateMultiplier: 1.25 },
  t: { text: 'tuh', rateMultiplier: 1.25 },
  w: { text: 'vvv', rateMultiplier: 0.95 },
  x: { text: 'kss', rateMultiplier: 1.1 },

  // Vanliga svenska ljudkombinationer (sje-, tje- och ng-ljud)
  stj: { text: 'sch', rateMultiplier: 0.95 },
  skj: { text: 'sch', rateMultiplier: 0.95 },
  sj: { text: 'sch', rateMultiplier: 0.95 },
  sk: { text: 'sch', rateMultiplier: 0.95 },
  tj: { text: 'tje', rateMultiplier: 1.15 },
  kj: { text: 'tje', rateMultiplier: 1.15 },
  ng: { text: 'äng', rateMultiplier: 0.95 },
};

export const SWEDISH_ALPHABET = [
  'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j',
  'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't',
  'u', 'v', 'w', 'x', 'y', 'z', 'å', 'ä', 'ö',
] as const;

export const SWEDISH_SOUND_COMBINATIONS = [
  'sj', 'sk', 'stj', 'tj', 'kj', 'ng',
] as const;

/**
 * Multi-letter phoneme clusters sorted longest-first so 'stj'/'skj' match
 * before 2-letter clusters like 'tj'/'kj'.
 */
const PHONEME_CLUSTERS = ['stj', 'skj', 'sj', 'sk', 'tj', 'kj', 'ng'] as const;

export interface CharacterSpeechSpec {
  text: string;
  rateMultiplier: number;
  matchedToken: string;
}

const SWEDISH_DIGITS: Record<string, string> = {
  '0': 'noll',
  '1': 'ett',
  '2': 'två',
  '3': 'tre',
  '4': 'fyra',
  '5': 'fem',
  '6': 'sex',
  '7': 'sju',
  '8': 'åtta',
  '9': 'nio',
};

const LETTER_REGEX = /^[a-zA-ZåäöÅÄÖéèüÉÈÜ]$/;
const DIGIT_REGEX = /^[0-9]$/;
const WORD_CHAR_REGEX = /[a-zA-ZåäöÅÄÖéèüÉÈÜ0-9-]/;
const SENTENCE_END_REGEX = /[.!?]/;

export function isSpeakableCharacter(char: string): boolean {
  return LETTER_REGEX.test(char) || DIGIT_REGEX.test(char);
}

export function getCharacterSpeechSpec(
  token: string,
  mode: LetterSpeechMode
): CharacterSpeechSpec | null {
  if (mode === 'off' || !token) return null;

  const lower = token.toLowerCase();
  if (lower.length === 1 && DIGIT_REGEX.test(lower)) {
    return {
      text: SWEDISH_DIGITS[lower] ?? lower,
      rateMultiplier: 1.0,
      matchedToken: token,
    };
  }

  if (mode === 'sound') {
    const normalized =
      lower === 'é' || lower === 'è' ? 'e' : lower === 'ü' ? 'y' : lower;
    const entry = PHONEME_MAP[normalized];
    if (!entry) return null;
    return {
      text: entry.text,
      rateMultiplier: entry.rateMultiplier,
      matchedToken: lower,
    };
  }

  if (!LETTER_REGEX.test(lower)) {
    return null;
  }

  return {
    text: SWEDISH_LETTER_NAMES[lower] ?? lower,
    rateMultiplier: 1.0,
    matchedToken: token,
  };
}

/**
 * Resolves what to speak right after a character is inserted at `cursorPos`.
 * In 'sound' mode, checks multi-letter Swedish sound combinations (stj, skj, sj,
 * sk, tj, kj, ng) ending at the cursor before falling back to the single letter.
 */
export function getSpeechSpecAtCursor(
  text: string,
  cursorPos: number,
  mode: LetterSpeechMode
): CharacterSpeechSpec | null {
  if (mode === 'off' || cursorPos <= 0) return null;

  const insertedChar = text.charAt(cursorPos - 1);

  if (mode === 'sound' && LETTER_REGEX.test(insertedChar)) {
    const tail = text.slice(Math.max(0, cursorPos - 3), cursorPos).toLowerCase();
    for (const cluster of PHONEME_CLUSTERS) {
      if (tail.endsWith(cluster)) {
        const entry = PHONEME_MAP[cluster];
        if (entry) {
          return {
            text: entry.text,
            rateMultiplier: entry.rateMultiplier,
            matchedToken: cluster,
          };
        }
      }
    }
  }

  return getCharacterSpeechSpec(insertedChar, mode);
}

export function getCharacterSpeechText(
  char: string,
  mode: LetterSpeechMode
): string | null {
  return getCharacterSpeechSpec(char, mode)?.text ?? null;
}

/**
 * Extracts the completed word immediately preceding the inserted space/newline
 * at `spaceIndex`. Avoids re-reading if the user pressed space right after a
 * sentence terminator (. ! ?) when sentence reading is enabled.
 */
export function extractLastWordBeforeCursor(
  text: string,
  spaceIndex: number,
  skipAfterSentenceEnd = true
): string | null {
  let end = spaceIndex - 1;
  if (end < 0) return null;

  // If space follows another space, do not re-read the previous word
  if (/\s/.test(text[end])) {
    return null;
  }

  // If space follows sentence-ending punctuation and sentence reading handles it, skip
  if (skipAfterSentenceEnd && SENTENCE_END_REGEX.test(text[end])) {
    return null;
  }

  // Step past trailing soft punctuation (e.g., comma, semicolon, colon, closing quote)
  while (end >= 0 && /[,;:"'”’)\]]/.test(text[end])) {
    end -= 1;
  }

  if (end < 0 || !WORD_CHAR_REGEX.test(text[end])) {
    return null;
  }

  let start = end;
  while (start > 0 && WORD_CHAR_REGEX.test(text[start - 1])) {
    start -= 1;
  }

  const candidate = text.slice(start, end + 1).replace(/^-+|-+$/g, '');
  if (!candidate || !/[a-zA-ZåäöÅÄÖéèüÉÈÜ0-9]/.test(candidate)) {
    return null;
  }

  return candidate;
}

/**
 * Extracts the newly completed sentence ending with `.`, `!`, or `?` at `cursorPos - 1`.
 */
export function extractCompletedSentenceBeforeCursor(
  text: string,
  cursorPos: number
): string | null {
  const endIdx = cursorPos - 1;
  if (endIdx < 0 || !SENTENCE_END_REGEX.test(text[endIdx])) {
    return null;
  }

  // Ignore repeated punctuation like ".." or "!!"
  if (endIdx > 0 && SENTENCE_END_REGEX.test(text[endIdx - 1])) {
    return null;
  }

  let startIdx = endIdx - 1;
  while (startIdx >= 0) {
    const ch = text[startIdx];
    if (SENTENCE_END_REGEX.test(ch) || ch === '\n') {
      startIdx += 1;
      break;
    }
    startIdx -= 1;
  }

  if (startIdx < 0) startIdx = 0;

  const sentence = text.slice(startIdx, endIdx + 1).trim();
  // Ensure there is actual speakable content before the punctuation mark
  if (!/[a-zA-ZåäöÅÄÖéèüÉÈÜ0-9]/.test(sentence)) {
    return null;
  }

  return sentence;
}

/**
 * Splits full document text into readable chunks (sentences/lines) so long texts
 * read smoothly through Web Speech API without hitting browser utterance limits.
 */
export function splitTextIntoReadableChunks(text: string): string[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  const matches = trimmed.match(/[^.!?\n]+[.!?]?|\n+/g);
  if (!matches) return [trimmed];

  return matches
    .map((chunk) => chunk.trim())
    .filter((chunk) => /[a-zA-ZåäöÅÄÖéèüÉÈÜ0-9]/.test(chunk));
}

export function getTextStatistics(text: string): {
  words: number;
  characters: number;
  sentences: number;
} {
  const characters = text.length;
  const trimmed = text.trim();
  if (!trimmed) {
    return { words: 0, characters: 0, sentences: 0 };
  }

  const words = trimmed.split(/\s+/).filter(Boolean).length;
  const sentenceMatches = trimmed.match(/[.!?]+(?=\s|$)/g);
  const sentences = sentenceMatches ? sentenceMatches.length : 0;

  return { words, characters, sentences };
}
