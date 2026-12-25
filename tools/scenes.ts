/** Developer tool: look at one 3D scene on its own, e.g. scenes.html?s=mela&n=10 */
import { addView, lockQuality, ready3D } from '../src/three/renderer';
import { createMelaView } from '../src/three/mela';
import { createYardView } from '../src/three/yard';
import { createTrainView } from '../src/three/sentenceTrain';
import { createToyView } from '../src/three/toyView';
import { PLOTS, type RideId } from '../src/state/melaRules';

const q = new URLSearchParams(location.search);
const el = document.getElementById('v')!;
if (q.get('low') === null) lockQuality('high');
else lockQuality('low');
ready3D();
const n = Number(q.get('n') ?? 10);
const s = q.get('s');
if (s === 'mela') {
  const v = createMelaView(el, {
    rides: PLOTS.slice(0, n),
    extras: Number(q.get('x') ?? 0),
    dusk: q.has('dusk'),
  });
  if (q.get('focus')) v.focus(q.get('focus') as RideId);
  addView(v);
  Object.assign(window, { v });
} else if (s === 'yard') {
  const v = createYardView(el, (q.get('id') ?? 'giantwheel') as RideId);
  for (let i = 0; i < n; i++) v.place();
  v.setSpeed(2);
  addView(v);
  Object.assign(window, { v });
} else if (s === 'train') {
  const cards = [
    { picture: 'me', text: 'मुझे', type: 'person' as const },
    { picture: 'water', text: 'पानी', type: 'thing' as const },
    { picture: 'want', text: 'चाहिए', type: 'action' as const },
    { picture: 'fan', text: 'ફેન', type: 'thing' as const },
  ].slice(0, Number(q.get('c') ?? 3));
  const v = createTrainView(el, cards.length);
  cards.forEach((c, i) => v.load(i, c, i < n ? 0 : 0.3));
  addView(v);
  Object.assign(window, { v });
} else {
  const v = createToyView(el, q.get('id') ?? 'washing-machine')!;
  addView(v);
  Object.assign(window, { v });
}
