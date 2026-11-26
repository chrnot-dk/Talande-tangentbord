import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface VoiceOption {
  voice: SpeechSynthesisVoice;
  isSwedish: boolean;
  label: string;
}

interface UseSpeechSynthesisOptions {
  rate: number;
  voiceURI: string;
}

export function useSpeechSynthesis({ rate, voiceURI }: UseSpeechSynthesisOptions) {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isReadingFullText, setIsReadingFullText] = useState(false);

  const generationRef = useRef(0);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!isSupported) return;

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length > 0) {
        setVoices(available);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, [isSupported]);

  // Cancel any active speech on unmount
  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  const sortedVoices = useMemo<VoiceOption[]>(() => {
    const swedish: VoiceOption[] = [];
    const others: VoiceOption[] = [];

    for (const voice of voices) {
      const langLower = voice.lang.toLowerCase();
      const isSwedish = langLower.startsWith('sv');
      const item: VoiceOption = {
        voice,
        isSwedish,
        label: `${voice.name} (${voice.lang})`,
      };
      if (isSwedish) {
        swedish.push(item);
      } else {
        others.push(item);
      }
    }

    // Prefer sv-SE voices and local/natural voices first
    swedish.sort((a, b) => {
      const aSE = a.voice.lang.toLowerCase() === 'sv-se' ? 0 : 1;
      const bSE = b.voice.lang.toLowerCase() === 'sv-se' ? 0 : 1;
      if (aSE !== bSE) return aSE - bSE;
      return a.voice.name.localeCompare(b.voice.name, 'sv');
    });

    others.sort((a, b) => a.voice.name.localeCompare(b.voice.name, 'sv'));

    return [...swedish, ...others];
  }, [voices]);

  const swedishVoices = useMemo(
    () => sortedVoices.filter((v) => v.isSwedish),
    [sortedVoices]
  );

  const activeVoice = useMemo<SpeechSynthesisVoice | null>(() => {
    if (voices.length === 0) return null;
    if (voiceURI) {
      const matched = voices.find((v) => v.voiceURI === voiceURI);
      if (matched) return matched;
    }
    if (swedishVoices.length > 0) {
      return swedishVoices[0].voice;
    }
    return null;
  }, [voices, voiceURI, swedishVoices]);

  const stop = useCallback(() => {
    if (!isSupported) return;
    generationRef.current += 1;
    activeUtteranceRef.current = null;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsReadingFullText(false);
  }, [isSupported]);

  const speakImmediate = useCallback(
    (textToSpeak: string, options?: { rateMultiplier?: number }) => {
      if (!isSupported || !textToSpeak.trim()) return;

      const currentGen = ++generationRef.current;
      window.speechSynthesis.cancel();
      setIsReadingFullText(false);

      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = activeVoice?.lang || 'sv-SE';
      if (activeVoice) {
        utterance.voice = activeVoice;
      }
      const targetRate = rate * (options?.rateMultiplier ?? 1.0);
      utterance.rate = Math.min(2.0, Math.max(0.5, targetRate));
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        if (generationRef.current !== currentGen) return;
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        if (generationRef.current !== currentGen) return;
        setIsSpeaking(false);
        activeUtteranceRef.current = null;
      };

      utterance.onerror = () => {
        if (generationRef.current !== currentGen) return;
        setIsSpeaking(false);
        activeUtteranceRef.current = null;
      };

      activeUtteranceRef.current = utterance;
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [isSupported, activeVoice, rate]
  );

  const speakSequence = useCallback(
    (chunks: string[], onChunkStart?: (chunk: string, index: number) => void) => {
      if (!isSupported || chunks.length === 0) return;

      const currentGen = ++generationRef.current;
      window.speechSynthesis.cancel();
      setIsReadingFullText(true);
      setIsSpeaking(true);

      const speakAtIndex = (index: number) => {
        if (generationRef.current !== currentGen) return;

        if (index >= chunks.length) {
          setIsSpeaking(false);
          setIsReadingFullText(false);
          activeUtteranceRef.current = null;
          return;
        }

        const chunk = chunks[index];
        onChunkStart?.(chunk, index);

        const utterance = new SpeechSynthesisUtterance(chunk);
        utterance.lang = activeVoice?.lang || 'sv-SE';
        if (activeVoice) {
          utterance.voice = activeVoice;
        }
        utterance.rate = Math.min(1.5, Math.max(0.5, rate));
        utterance.pitch = 1.0;

        utterance.onend = () => {
          if (generationRef.current !== currentGen) return;
          speakAtIndex(index + 1);
        };

        utterance.onerror = () => {
          if (generationRef.current !== currentGen) return;
          setIsSpeaking(false);
          setIsReadingFullText(false);
          activeUtteranceRef.current = null;
        };

        activeUtteranceRef.current = utterance;
        window.speechSynthesis.speak(utterance);
      };

      speakAtIndex(0);
    },
    [isSupported, activeVoice, rate]
  );

  return {
    isSupported,
    sortedVoices,
    swedishVoices,
    activeVoice,
    isSpeaking,
    isReadingFullText,
    speakImmediate,
    speakSequence,
    stop,
  };
}
