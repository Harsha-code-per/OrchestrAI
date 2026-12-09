// Browser entry: styles, then mount. zod runs without code generation so the strict CSP (no eval) is never violated.
import '@fontsource-variable/bricolage-grotesque/wght.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { z } from 'zod';
import { App } from './App';
import './styles/tokens.css';
import './styles/base.css';
import './styles/form.css';
import './styles/stage.css';
import './styles/plan.css';

z.config({ jitless: true });

const root = document.getElementById('root');
if (!root) throw new Error('Missing #root element');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
