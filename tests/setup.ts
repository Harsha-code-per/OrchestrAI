// Test setup: DOM matchers, cleanup between component tests, and a silent logger so expected failures do not flood the output.
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { setLogLevel } from '../src/server/lib/logger';

setLogLevel('silent');
afterEach(cleanup);
