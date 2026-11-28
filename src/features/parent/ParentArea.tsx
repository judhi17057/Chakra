/**
 * Hidden parent area (reached only through the hold-and-answer gate).
 * Plain, readable pages in English; nothing here links outside the app.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { navigate, parts, useRoute } from '../../app/router';
import { listLogs, type LogRecord } from '../../db/db';
import { storageInfo } from '../../db/storage';
import { getWord } from '../../state/library';
import { useSession } from '../../state/session';
import { useSettings } from '../../state/settings';
import { AudioCheckPage, StoragePage } from './AudioCheckPage';
import { ChoicesPage } from './ChoicesPage';
import { ForParentsPage, PrivacyPage } from './InfoPages';
import { SentencesPage } from './SentencesPage';
import { SettingsPage } from './SettingsPage';
import { TalkerPage } from './TalkerPage';
import { TAGLINE } from './strings';
import { WordsPage } from './WordsPage';

const PAGES: { id: string; title: string; desc: string }[] = [
  { id: 'quickstart', title: 'Quick start', desc: 'The first 5 things to set up' },
  { id: 'settings', title: 'Settings', desc: 'Language, sound, session, home tiles, interest' },
  {
    id: 'words',
    title: 'Words, photos & voice',
    desc: 'Record your voice, add real photos, rename family words',
  },
  { id: 'talker', title: 'Talker', desc: 'Board size, his own phrases, quick buttons, modelling' },
  { id: 'choices', title: 'Choices', desc: 'Set up pairs with his real things' },
  { id: 'sentences', title: 'Sentences', desc: 'Level, your own sentences and recordings' },
  {
    id: 'audio',
    title: 'Audio & language check',
    desc: 'Missing voices, translations and recordings',
  },
  { id: 'storage', title: 'Storage', desc: 'Space used on this device' },
  { id: 'log', title: 'Activity log', desc: 'What he chose, said and tried' },
  { id: 'about', title: 'For parents', desc: 'What this app is (and is not), tips, colour key' },
  { id: 'privacy', title: 'Privacy', desc: 'Nothing leaves this device' },
];

export default function ParentArea() {
  const [, page] = parts(useRoute());
  // Scroll to top when the page changes.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);
  const current = PAGES.find((p) => p.id === page);
  let body: ReactNode;
  switch (page) {
    case 'quickstart':
      body = <QuickStartPage />;
      break;
    case 'settings':
      body = <SettingsPage />;
      break;
    case 'words':
      body = <WordsPage />;
      break;
    case 'talker':
      body = <TalkerPage />;
      break;
    case 'choices':
      body = <ChoicesPage />;
      break;
    case 'sentences':
      body = <SentencesPage />;
      break;
    case 'audio':
      body = <AudioCheckPage />;
      break;
    case 'storage':
      body = <StoragePage />;
      break;
    case 'log':
      body = <LogPage />;
      break;
    case 'about':
      body = <ForParentsPage />;
      break;
    case 'privacy':
      body = <PrivacyPage />;
      break;
    default:
      body = <ParentHome />;
  }
  return (
    <div className="parent" lang="en" data-testid="parent-area">
      <header className="parent-header">
        <div>
          <h1>{current ? current.title : 'Parent area'}</h1>
          <p className="tagline">Chakra · {TAGLINE}</p>
        </div>
        <div className="btn-row">
          {current && (
            <button type="button" className="btn" onClick={() => navigate('/parent')}>
              ← Parent area
            </button>
          )}
          <BackToChild />
        </div>
      </header>
      <main>{body}</main>
    </div>
  );
}

function BackToChild() {
  return (
    <button
      type="button"
      className="btn primary"
      data-testid="back-to-child"
      onClick={() => {
        useSession.getState().restart();
        navigate('/');
      }}
    >
      Back to child screens
    </button>
  );
}

function ParentHome() {
  const ended = useSession((s) => s.ended);
  const [low, setLow] = useState(false);
  useEffect(() => {
    void storageInfo().then((i) => setLow(i.low));
  }, []);
  return (
    <>
      {low && (
        <p className="notice" role="alert">
          Space for Chakra is running low on this device. See Storage before adding more photos or
          recordings.
        </p>
      )}
      {ended && (
        <p className="notice">
          The session time ended and he saw the calm “All done” screen. “Back to child screens”
          starts a new session.
        </p>
      )}
      <nav className="nav-grid" aria-label="Parent pages">
        {PAGES.map((p) => (
          <button
            key={p.id}
            type="button"
            className="nav-card"
            onClick={() => navigate(`/parent/${p.id}`)}
            data-testid={`nav-${p.id}`}
          >
            <strong>{p.title}</strong>
            <span>{p.desc}</span>
          </button>
        ))}
      </nav>
      <p className="muted" style={{ marginTop: 24 }}>
        Chakra is a home-practice and communication support tool. It does not replace a speech
        therapist, occupational therapist, special educator or developmental paediatrician.
      </p>
    </>
  );
}

const QUICK_STEPS: { id: string; title: string; body: string; go: string }[] = [
  {
    id: 'photo',
    title: 'Add his fan photo',
    body: 'Open Words → find “fan” → Take photo. Take a picture of the fan he loves.',
    go: '/parent/words',
  },
  {
    id: 'record',
    title: 'Record 10 words in your voice',
    body: 'Open Words and press Record next to 10 words he hears every day (water, Mummy, fan, more, all done…).',
    go: '/parent/words',
  },
  {
    id: 'phrases',
    title: 'Add his phrases',
    body: 'Open Talker → My Phrases. Write the phrases he says exactly as he says them (like “go running”), what each one means to him, and record them in your voice.',
    go: '/parent/talker',
  },
  {
    id: 'tiles',
    title: 'Pick 3 home tiles',
    body: 'Settings → Home screen tiles. Fewer tiles = calmer screen. Start with 3.',
    go: '/parent/settings',
  },
  {
    id: 'session',
    title: 'Set the session length',
    body: 'Settings → Session length. 10 minutes is a good start. The app finishes the current item before the calm “All done”.',
    go: '/parent/settings',
  },
];

function QuickStartPage() {
  const done = useSettings((s) => s.settings.quickStart);
  const update = useSettings((s) => s.update);
  return (
    <>
      <p>Five small steps make Chakra feel like his world. Tick them off as you go.</p>
      <ol>
        {QUICK_STEPS.map((s) => (
          <li key={s.id} className="panel" style={{ listStyle: 'none' }}>
            <label className="check">
              <input
                type="checkbox"
                checked={done.includes(s.id)}
                onChange={(e) =>
                  update({
                    quickStart: e.target.checked ? [...done, s.id] : done.filter((d) => d !== s.id),
                  })
                }
              />
              <strong>{s.title}</strong>
            </label>
            <p>{s.body}</p>
            <button type="button" className="btn" onClick={() => navigate(s.go)}>
              Go there
            </button>
          </li>
        ))}
      </ol>
    </>
  );
}

const EVENT_TEXT: Record<string, string> = {
  viewed: 'looked at',
  chose: 'chose',
  said: 'SAID',
  tried: 'tried to say',
  built: 'made the sentence',
  'ordered-own': 'put in order on his own',
  'ordered-prompted': 'put in order with a little help',
  listened: 'listened to',
  tapped: 'tapped (Talker)',
  modelled: 'parent modelled (Talker)',
  spoke: 'said the message',
  quick: 'used the quick button',
};

function LogPage() {
  const profileId = useSettings((s) => s.profile?.id);
  const [rows, setRows] = useState<LogRecord[] | null>(null);
  useEffect(() => {
    if (profileId) void listLogs(profileId, 150).then(setRows);
  }, [profileId]);
  if (!rows) return <p>Loading…</p>;
  if (!rows.length) return <p>Nothing yet. Activity appears here as he uses the app.</p>;
  return (
    <>
      <p className="muted">
        The newest first. Saved only on this device. Charts and progress stages come in a later
        update.
      </p>
      <table className="table">
        <thead>
          <tr>
            <th scope="col">When</th>
            <th scope="col">Activity</th>
            <th scope="col">What happened</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td>{new Date(r.ts).toLocaleString()}</td>
              <td>{r.activity}</td>
              <td>
                {EVENT_TEXT[r.event] ?? r.event}{' '}
                {/* Talker phrases and messages carry their words in `detail`. */}
                {r.activity === 'talker' && r.detail
                  ? `“${r.detail}”`
                  : r.itemId
                    ? (getWord(r.itemId)?.text.en ?? r.itemId)
                    : ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
