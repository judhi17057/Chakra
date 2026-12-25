import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// Fonts are bundled with the app (no network). Only the scripts we use, regular + bold.
import '@fontsource/noto-sans/latin-400.css';
import '@fontsource/noto-sans/latin-700.css';
import '@fontsource/noto-sans-devanagari/devanagari-400.css';
import '@fontsource/noto-sans-devanagari/devanagari-700.css';
import '@fontsource/noto-sans-gujarati/gujarati-400.css';
import '@fontsource/noto-sans-gujarati/gujarati-700.css';
import '@fontsource/noto-sans-tamil/tamil-400.css';
import '@fontsource/noto-sans-tamil/tamil-700.css';
import '@fontsource/noto-sans-bengali/bengali-400.css';
import '@fontsource/noto-sans-bengali/bengali-700.css';
import '@fontsource/noto-sans-oriya/oriya-400.css';
import '@fontsource/noto-sans-oriya/oriya-700.css';
// Baloo: one rounded, friendly family drawn in India for all seven scripts (child screens).
import '@fontsource/baloo-2/latin-700.css';
import '@fontsource/baloo-2/devanagari-700.css';
import '@fontsource/baloo-bhai-2/gujarati-700.css';
import '@fontsource/baloo-thambi-2/tamil-700.css';
import '@fontsource/baloo-da-2/bengali-700.css';
import '@fontsource/baloo-bhaina-2/oriya-700.css';
import './styles/global.css';
import './styles/play.css';

import { App } from './app/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
