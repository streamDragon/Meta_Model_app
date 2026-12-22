/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Root-absolute asset paths: /feature/<id> links are rewritten to index.html, and
// relative paths would look for the bundle under /feature/assets/ (blank page).
export default defineConfig({
  base: '/',
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['src/**/*.test.{ts,tsx}'],
  },
});
