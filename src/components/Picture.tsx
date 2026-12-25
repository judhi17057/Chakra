/**
 * Shows the parent's real photo for a word if there is one (and photos are on),
 * otherwise the built-in picture.
 */
import { getWord, photoFor, useLibrary } from '../state/library';
import { useSettings } from '../state/settings';
import { Pic } from './Pic';

interface Props {
  wordId: string;
  /** Accessible name. Leave empty when the label is visible next to the picture. */
  label?: string;
  animate?: boolean;
  mode?: 'once' | 'loop';
  /** Key to look for a photo under (defaults to the word). */
  photoKey?: string;
  /** Use the drawing even when a photo exists (e.g. ghost hints). */
  drawingOnly?: boolean;
}

/** The parent's photo for a word, if one should be shown. */
export function useWordPhoto(wordId: string, photoKey?: string): string | undefined {
  useLibrary((s) => s.version + Object.keys(s.photoUrls).length);
  const usePhotos = useSettings((s) => s.settings.usePhotos);
  if (!usePhotos) return undefined;
  return (photoKey ? photoFor(photoKey) : undefined) ?? photoFor(`word:${wordId}`);
}

export function Picture({ wordId, label, animate, mode, photoKey, drawingOnly }: Props) {
  const photo = useWordPhoto(wordId, photoKey);
  const word = getWord(wordId);
  if (photo && !drawingOnly) return <img src={photo} alt={label ?? ''} draggable={false} />;
  return (
    <Pic
      name={word?.picture ?? wordId}
      label={label}
      animate={animate}
      mode={mode}
      motion={word?.motion}
      fallbackText={word?.text.en ?? wordId}
    />
  );
}
