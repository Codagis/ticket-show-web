import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'navegador',
          environment: 'jsdom',
          include: ['src/testes/navegador/**/*.test.{ts,tsx}'],
          setupFiles: ['./src/testes/navegador/preparar.ts'],
        },
      },
      {
        extends: true,
        test: {
          name: 'servidor',
          environment: 'node',
          include: ['src/testes/servidor/**/*.test.ts'],
        },
      },
    ],
  },
});
