/**
 * Coaching tips for parents. General guidance only – not therapy and not medical advice.
 * Ask your child's speech therapist which goals to focus on.
 */
export interface Tip {
  id: string;
  title: string;
  body: string;
  /** Activities this tip is shown next to in the parent area. */
  for: ('words' | 'choices' | 'sentences' | 'general')[];
}

export const TIP_DISCLAIMER =
  'General guidance, not therapy. Your child’s therapist knows him best.';

export const tips: Tip[] = [
  {
    id: 'join',
    title: 'Join his interest',
    body: 'Start with what he loves – fans, wheels, the washing machine. Talk about what he is already looking at instead of pulling him to something new.',
    for: ['general', 'words'],
  },
  {
    id: 'face',
    title: 'Get face-to-face',
    body: 'Sit or kneel at his eye level so he can see your face and mouth while you say the word.',
    for: ['general', 'words'],
  },
  {
    id: 'wait',
    title: 'Wait and give him time',
    body: 'After you offer a choice, count to 10 silently. Many children need longer to plan their words. The app waits too before it gently helps.',
    for: ['general', 'choices'],
  },
  {
    id: 'model',
    title: 'Model, don’t quiz',
    body: 'Say the word or sentence yourself instead of asking “What is this?”. Showing is gentler than testing.',
    for: ['general', 'words', 'sentences'],
  },
  {
    id: 'add-one',
    title: 'Add one word',
    body: 'When he says “fan”, you say “big fan” or “fan spinning”. Just one word longer than what he said.',
    for: ['general', 'sentences'],
  },
  {
    id: 'praise',
    title: 'Praise every attempt',
    body: '“wa” for water is communication. Use “He tried!” and celebrate it – attempts grow into words.',
    for: ['general', 'choices'],
  },
  {
    id: 'short',
    title: 'Keep it short and fun',
    body: 'A few happy minutes beat a long session. Stop while he is still enjoying it. The session timer ends calmly for you.',
    for: ['general'],
  },
  {
    id: 'one-lang',
    title: 'One language per session',
    body: 'Pick one language for a session and stay with it. Switching mid-activity can be confusing. Talk with his therapist about which language to focus on.',
    for: ['general'],
  },
  {
    id: 'real',
    title: 'Use real things',
    body: 'Add photos of his own cup, his fan, his washing machine. Real objects help a picture make sense.',
    for: ['choices', 'words'],
  },
  {
    id: 'order',
    title: 'Say it, don’t correct it',
    body: 'If he puts cards in an unusual order, simply say the sentence the usual way once. Never say “wrong”.',
    for: ['sentences'],
  },
  {
    id: 'scripts',
    title: 'Respect his phrases',
    body: 'Whole phrases he repeats (like “go running”) often carry real meaning. Notice when he uses them and respond to what he means.',
    for: ['general'],
  },
];

export const tipsFor = (activity: Tip['for'][number]) =>
  tips.filter((t) => t.for.includes(activity));
