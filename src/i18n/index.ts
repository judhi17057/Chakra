/**
 * Active-language helpers for child screens. One language at a time, chosen by the
 * parent. Anything missing falls back to English (and is listed for the parent).
 */
import { useEffect } from 'react';
import { fill, languageInfo, uiFor } from '../content';
import type { Lang, UiStrings } from '../content/types';
import { useLibrary, wordLabel } from '../state/library';
import { useSettings } from '../state/settings';

export function useLang(): Lang {
  return useSettings((s) => s.settings.language);
}

export function useUi(): UiStrings {
  return uiFor(useLang());
}

/** Label for a word in the active language (re-renders when the parent renames it). */
export function useWordLabel(id: string) {
  const lang = useLang();
  useLibrary((s) => s.version);
  return wordLabel(id, lang);
}

/** Keep <html lang> and the font in step with the active language (screen readers, shaping). */
export function useDocumentLanguage(): void {
  const lang = useLang();
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.style.setProperty('--font-script', `'${languageInfo(lang).font}'`);
  }, [lang]);
}

/** "He said it!" etc. */
export function pronounWord(p: 'he' | 'she' | 'they' | undefined): string {
  return p === 'she' ? 'She' : p === 'they' ? 'They' : 'He';
}

export { fill };
