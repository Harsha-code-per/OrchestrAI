// Test setup: matchers for DOM assertions, and a silent logger so expected failures do not flood the output.
import '@testing-library/jest-dom/vitest';
import { setLogLevel } from '../src/server/lib/logger';

setLogLevel('silent');
