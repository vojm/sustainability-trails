import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative asset paths let the build sit under any subpath on a static host.
  base: './',
  plugins: [react()],
  test: { include: ['tests/unit/**/*.test.ts'] },
});
