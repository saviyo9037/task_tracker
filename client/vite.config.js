import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

function taskTableModule() {
  try {
    createRequire(import.meta.url).resolve('@tanstack/react-table');
    return fileURLToPath(new URL('./src/components/table/DataTable.jsx', import.meta.url));
  } catch {
    console.warn('Run npm install for TanStack Table. Using the native task table.');
    return fileURLToPath(new URL('./src/components/table/NativeTable.jsx', import.meta.url));
  }
}

const plugins = [react()];
try {
  createRequire(import.meta.url).resolve('@tailwindcss/vite');
  const { default: tailwind } = await import('@tailwindcss/vite');
  plugins.push(tailwind(), {
    name: 'taskflow-theme',
    transformIndexHtml: { order: 'pre', handler: () => [
      { tag: 'link', attrs: { rel: 'stylesheet', href: '/src/theme.css' }, injectTo: 'head-prepend' },
    ] },
  });
} catch (error) {
  if (error.code !== 'MODULE_NOT_FOUND') throw error;
}

export default defineConfig({
  plugins,
  // Vercel's system variable is build-time only. Expose only this boolean,
  // never any deployment variable values, to the browser bundle.
  define: { 'import.meta.env.VERCEL': JSON.stringify(process.env.VERCEL === '1') },
  // Do not let Vite publish the legacy VITE_API_BASE_URL value in Vercel bundles.
  // Non-Vercel builds retain the standard VITE_ prefix for local/API overrides.
  envPrefix: process.env.VERCEL === '1' ? [] : 'VITE_',
  resolve: { alias: {
    '@': fileURLToPath(new URL('./src', import.meta.url)),
    'taskflow-table': taskTableModule(),
  } },
  server: { port: 5173 },
});
