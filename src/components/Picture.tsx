/**
 * Shows the parent's real photo for a word if there is one (and photos are on),
 * otherwise the built-in drawing.
 */
import { Illustration } from '../illustrations';
import { getWord, photoFor, useLibrary } from '../state/library';
import { useSettings } from '../state/settings';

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

export function Picture({ wordId, label, animate, mode, photoKey, drawingOnly }: Props) {
  useLibrary((s) => s.version + Object.keys(s.photoUrls).length);
  const usePhotos = useSettings((s) => s.settings.usePhotos);
  const word = getWord(wordId);
  const photo =
    !drawingOnly && usePhotos
      ? (photoFor(photoKey ?? `word:${wordId}`) ??
        (photoKey ? photoFor(`word:${wordId}`) : undefined))
      : undefined;
  if (photo) {
    return <img src={photo} alt={label ?? ''} draggable={false} />;
  }
  return (
    <Illustration
      name={word?.picture ?? wordId}
      label={label}
      animate={animate}
      mode={mode}
      motion={word?.motion}
      fallbackText={word?.text.en ?? wordId}
    />
  );
}
