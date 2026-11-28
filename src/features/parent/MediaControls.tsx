/**
 * Record your voice / add a photo for any item. The microphone and camera are used only
 * when you press these buttons, and everything is saved on this device only.
 */
import { useEffect, useRef, useState } from 'react';
import {
  compressImage,
  playBlob,
  recordingSupported,
  startVoiceRecording,
  type ActiveRecording,
} from '../../audio/media';
import type { Lang } from '../../content/types';
import { getLinkedBlob, putMedia, removeLink, setLink } from '../../db/db';
import { hasLink, photoFor, useLibrary } from '../../state/library';
import { getProfileId, getSettings } from '../../state/settings';

export function RecordControl({
  itemKey,
  lang,
  label,
}: {
  itemKey: string;
  /** '*' for things that are not tied to a language (his own phrases). */
  lang: Lang | '*';
  label: string;
}) {
  useLibrary((s) => s.version);
  const [state, setState] = useState<'idle' | 'recording' | 'review' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const rec = useRef<ActiveRecording | null>(null);
  const draft = useRef<Blob | null>(null);
  const exists = hasLink(itemKey, lang, 'audio');
  useEffect(() => {
    return () => rec.current?.cancel();
  }, []);

  if (!recordingSupported())
    return <span className="muted">Recording is not supported in this browser.</span>;

  const start = async () => {
    try {
      setMessage('');
      rec.current = await startVoiceRecording(8000);
      setState('recording');
    } catch {
      setState('error');
      setMessage('Microphone not available. Check that you allowed microphone access.');
    }
  };
  const stop = async () => {
    if (!rec.current) return;
    draft.current = await rec.current.stop();
    rec.current = null;
    setState('review');
  };
  const play = async (blob?: Blob | null) => {
    const b = blob ?? (await getLinkedBlob(getProfileId(), itemKey, lang, 'audio'));
    if (b) await playBlob(b, { rate: 1, volume: getSettings().volume || 0.7 });
  };
  const save = async () => {
    if (!draft.current) return;
    const m = await putMedia(getProfileId(), 'audio', draft.current);
    await setLink(getProfileId(), itemKey, lang, 'audio', m.id);
    draft.current = null;
    await useLibrary.getState().refreshLinks();
    setState('idle');
    setMessage('Saved.');
  };
  const remove = async () => {
    await removeLink(getProfileId(), itemKey, lang, 'audio');
    await useLibrary.getState().refreshLinks();
    setMessage('Recording removed.');
  };

  return (
    <span className="btn-row" aria-live="polite">
      {state === 'idle' || state === 'error' ? (
        <button
          type="button"
          className="btn"
          onClick={start}
          aria-label={`${exists ? 'Re-record' : 'Record'}: ${label}`}
        >
          {exists ? 'Re-record' : 'Record'}
        </button>
      ) : null}
      {state === 'recording' && (
        <button type="button" className="btn primary" onClick={stop}>
          ● Stop (max 8 s)
        </button>
      )}
      {state === 'review' && (
        <>
          <button type="button" className="btn" onClick={() => void play(draft.current)}>
            Play back
          </button>
          <button type="button" className="btn primary" onClick={save}>
            Save
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => {
              draft.current = null;
              setState('idle');
            }}
          >
            Discard
          </button>
        </>
      )}
      {state === 'idle' && exists && (
        <>
          <button
            type="button"
            className="btn"
            onClick={() => void play()}
            aria-label={`Play: ${label}`}
          >
            Play
          </button>
          <button type="button" className="btn" onClick={remove} aria-label={`Delete: ${label}`}>
            Delete
          </button>
        </>
      )}
      {message && <span className="muted">{message}</span>}
    </span>
  );
}

export function PhotoControl({ itemKey, label }: { itemKey: string; label: string }) {
  useLibrary((s) => s.version + Object.keys(s.photoUrls).length);
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const url = photoFor(itemKey);
  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const small = await compressImage(file);
      const m = await putMedia(getProfileId(), 'photo', small);
      await setLink(getProfileId(), itemKey, '*', 'photo', m.id);
      await useLibrary.getState().refreshLinks();
    } finally {
      setBusy(false);
      if (camera.current) camera.current.value = '';
      if (gallery.current) gallery.current.value = '';
    }
  };
  return (
    <span className="btn-row">
      {url && (
        <img
          src={url}
          alt={`Photo for ${label}`}
          width={48}
          height={48}
          style={{ objectFit: 'cover', borderRadius: 8 }}
        />
      )}
      {busy ? (
        <span className="muted">Saving…</span>
      ) : (
        <>
          <button
            type="button"
            className="btn"
            onClick={() => camera.current?.click()}
            aria-label={`Take photo: ${label}`}
          >
            Take photo
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => gallery.current?.click()}
            aria-label={`Choose photo: ${label}`}
          >
            Choose photo
          </button>
        </>
      )}
      {url && (
        <button
          type="button"
          className="btn"
          aria-label={`Remove photo: ${label}`}
          onClick={async () => {
            await removeLink(getProfileId(), itemKey, '*', 'photo');
            await useLibrary.getState().refreshLinks();
          }}
        >
          Remove photo
        </button>
      )}
      {/* The camera is opened only when "Take photo" is pressed. */}
      <input
        ref={camera}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => void onFile(e.target.files?.[0])}
      />
      <input
        ref={gallery}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => void onFile(e.target.files?.[0])}
      />
    </span>
  );
}
