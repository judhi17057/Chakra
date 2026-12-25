/** Can this phone draw 3D? Kept apart from three.js so the first screen stays light. */
import { create } from 'zustand';
import { useSettings } from '../state/settings';

interface Gl3D {
  /** null = not tried yet, false = this device cannot do 3D (use flat pictures). */
  works: boolean | null;
}
export const useGl = create<Gl3D>(() => ({ works: null }));

/** Should screens use live 3D? Off when the parent chose flat pictures or the phone cannot. */
export function use3D(): boolean {
  const wanted = useSettings((s) => s.settings.pictures3d);
  const works = useGl((s) => s.works);
  return wanted && works !== false;
}
