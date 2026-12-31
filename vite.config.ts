import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { APP_NAME } from './src/marca.ts';

// GitHub Pages sirve el sitio en https://<usuario>.github.io/<repositorio>/. Al publicar, el despliegue
// pasa la carpeta con --base (.github/workflows/deploy.yml); esta es la de trabajo en local.
export default defineConfig({
  base: '/bash-quest/',
  plugins: [react(), { name: 'titulo', transformIndexHtml: () => [{ tag: 'title', children: APP_NAME }] }],
  test: {
    include: ['tests/**/*.test.ts', 'src/**/*.test.ts'],
    // Las reglas de Firestore necesitan el emulador: `npm run test:reglas`.
    exclude: ['tests/reglas/**', 'node_modules/**'],
    environment: 'node',
  },
});
