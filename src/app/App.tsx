/**
 * App frame: starts the stores, applies the calm theme, and shows one screen at a time.
 * Every activity is lazy-loaded so the first load stays small on cheap phones.
 */
import { lazy, Suspense, useEffect } from 'react';
import { setSfxVolume, unlockAudio } from '../audio/sfx';
import { initTTS } from '../audio/tts';
import { requestPersist } from '../db/storage';
import { isNativeApp } from '../native/platform';
import { useDocumentLanguage } from '../i18n';
import { useLibrary } from '../state/library';
import { useSettings } from '../state/settings';
import { HomeScreen } from '../features/home/HomeScreen';
import { parts, useRoute } from './router';

const TalkerScreen = lazy(() => import('../features/talker/TalkerScreen'));
const WordsScreen = lazy(() => import('../features/words/WordsScreen'));
const ChoicesScreen = lazy(() => import('../features/choices/ChoicesScreen'));
const SentencesScreen = lazy(() => import('../features/sentences/SentencesScreen'));
const AllDoneScreen = lazy(() => import('../features/done/AllDoneScreen'));
const ParentArea = lazy(() => import('../features/parent/ParentArea'));
const RewardLayer = lazy(() =>
  import('../themes/reward').then((m) => ({ default: m.RewardLayer })),
);

/** After the first screen is up, quietly load the activities so they open instantly. */
function prefetchActivities() {
  const load = () => {
    void import('../features/talker/TalkerScreen');
    void import('../features/words/WordsScreen');
    void import('../features/choices/ChoicesScreen');
    void import('../features/sentences/SentencesScreen');
    void import('../themes/reward');
  };
  const w = window as Window & { requestIdleCallback?: (cb: () => void) => void };
  if (w.requestIdleCallback) w.requestIdleCallback(load);
  else setTimeout(load, 1500);
}

export function App() {
  const ready = useSettings((s) => s.ready);
  const settings = useSettings((s) => s.settings);
  const route = useRoute();
  useDocumentLanguage();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await useSettings.getState().init();
      const id = useSettings.getState().profile?.id;
      if (id && !cancelled) await useLibrary.getState().load(id);
      initTTS();
      if (isNativeApp()) void import('../native/android').then((m) => m.initAndroid());
      else void requestPersist();
      prefetchActivities();
    })();
    const unlock = () => unlockAudio();
    window.addEventListener('pointerdown', unlock, { once: true });
    // iOS Safari ignores touch-action for pinch; stop the gesture on child screens.
    const noPinch = (e: Event) => {
      if (!location.hash.startsWith('#/parent')) e.preventDefault();
    };
    document.addEventListener('gesturestart', noPinch);
    return () => {
      cancelled = true;
      window.removeEventListener('pointerdown', unlock);
      document.removeEventListener('gesturestart', noPinch);
    };
  }, []);

  // Theme and calm-mode switches on the root element.
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.interest = settings.interest;
    root.classList.toggle('reduce-motion', settings.reduceMotion);
    setSfxVolume(settings.volume, settings.muted);
  }, [settings.interest, settings.reduceMotion, settings.volume, settings.muted]);

  if (!ready) return <div className="splash">Chakra</div>;

  const [section] = parts(route);
  let screen;
  switch (section) {
    case 'talk':
      screen = <TalkerScreen />;
      break;
    case 'words':
      screen = <WordsScreen />;
      break;
    case 'choices':
      screen = <ChoicesScreen />;
      break;
    case 'sentences':
      screen = <SentencesScreen />;
      break;
    case 'done':
      screen = <AllDoneScreen />;
      break;
    case 'parent':
      screen = <ParentArea />;
      break;
    default:
      screen = <HomeScreen />;
  }

  return (
    <>
      <Suspense fallback={<div className="splash" aria-busy="true" />}>{screen}</Suspense>
      <Suspense fallback={null}>
        <RewardLayer />
      </Suspense>
    </>
  );
}
