// Imported first by main.tsx. Schemas read this setting when they are built, so it must be set before any of them exists:
// with it, zod never tries to generate code, and the strict CSP (no eval) is never violated.
import { z } from 'zod';

z.config({ jitless: true });
