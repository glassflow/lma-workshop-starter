import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'app',
          environment: 'jsdom',
          setupFiles: ['./tests/setup.js'],
          include: ['tests/**/*.test.{js,jsx}', 'src/**/*.test.{js,jsx}'],
          exclude: ['tests/server/**'],
        },
      },
      {
        test: {
          name: 'server',
          environment: 'node',
          include: ['tests/server/**/*.test.js'],
        },
      },
    ],
  },
});
