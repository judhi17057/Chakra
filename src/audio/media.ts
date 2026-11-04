/** Playing parent recordings, recording the parent's voice, and shrinking photos. */

let currentAudio: HTMLAudioElement | null = null;

export function stopRecordingPlayback(): void {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.src = '';
    currentAudio = null;
  }
}

/** Play an audio blob; resolves true when it finished playing. */
export function playBlob(blob: Blob, opts: { rate: number; volume: number }): Promise<boolean> {
  stopRecordingPlayback();
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    const a = new Audio(url);
    currentAudio = a;
    a.volume = Math.min(1, Math.max(0, opts.volume));
    a.playbackRate = opts.rate;
    (a as HTMLAudioElement & { preservesPitch?: boolean }).preservesPitch = true;
    let started = false;
    const finish = (ok: boolean) => {
      URL.revokeObjectURL(url);
      if (currentAudio === a) currentAudio = null;
      resolve(ok);
    };
    a.onended = () => finish(true);
    a.onpause = () => {
      if (started && !a.ended) finish(true);
    };
    a.onerror = () => finish(false);
    a.play().then(
      () => {
        started = true;
      },
      () => finish(false),
    );
  });
}

export function recordingSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.MediaRecorder !== 'undefined' &&
    !!navigator.mediaDevices?.getUserMedia
  );
}

function pickMime(): string {
  const options = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  for (const m of options) if (MediaRecorder.isTypeSupported?.(m)) return m;
  return '';
}

export interface ActiveRecording {
  stop(): Promise<Blob>;
  cancel(): void;
}

/**
 * Start recording from the microphone. The browser asks permission the first time.
 * Recording stops by itself after `maxMs`.
 */
export async function startVoiceRecording(maxMs = 8000): Promise<ActiveRecording> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true },
  });
  const mime = pickMime();
  const rec = new MediaRecorder(
    stream,
    mime ? { mimeType: mime, audioBitsPerSecond: 48000 } : undefined,
  );
  const chunks: Blob[] = [];
  rec.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data);
  };
  const stopped = new Promise<Blob>((resolve) => {
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      resolve(new Blob(chunks, { type: rec.mimeType || mime || 'audio/webm' }));
    };
  });
  rec.start();
  const timer = setTimeout(() => {
    if (rec.state === 'recording') rec.stop();
  }, maxMs);
  return {
    stop() {
      clearTimeout(timer);
      if (rec.state === 'recording') rec.stop();
      return stopped;
    },
    cancel() {
      clearTimeout(timer);
      if (rec.state === 'recording') rec.stop();
      stream.getTracks().forEach((t) => t.stop());
    },
  };
}

/** Resize a photo to at most `max` px and save as JPEG, to keep storage small. */
export async function compressImage(file: Blob, max = 900, quality = 0.8): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext('2d');
    if (!g) return file;
    g.drawImage(img, 0, 0, w, h);
    const out = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', quality),
    );
    return out && out.size < file.size ? out : file;
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(url);
  }
}
