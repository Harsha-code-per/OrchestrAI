// Unit, component and HTTP tests. Coverage thresholds are enforced so untested code fails CI.
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    include: ['tests/**/*.test.{ts,tsx}'],
    setupFiles: ['tests/setup.ts'],
    environment: 'node',
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // Process entry points only: they start a server or mount React; the e2e suite drives both.
      exclude: ['src/server/main.ts', 'src/client/main.tsx', 'src/**/*.d.ts'],
      thresholds: { lines: 95, functions: 95, statements: 95, branches: 90 },
    },
  },
});
