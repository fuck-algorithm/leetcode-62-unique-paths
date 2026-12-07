import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    coverage: {
      provider: 'v8',
      include: ['src/utils/algorithm.ts'],
      reporter: ['text', 'html'],
      thresholds: { lines: 60, functions: 60, branches: 50 },
    },
  },
});
