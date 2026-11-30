import { defineConfig, Plugin } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

// Cobertura combinada: pruebas unitarias + pruebas de integración (Supertest) en una sola corrida.
// La corrida falla si algo del código fuente queda sin cubrir.
// Para los metadatos de los decoradores el compilador genera `typeof X === "undefined" ? ...`.
// Esas ramas no existen en el código fuente, así que se excluyen de la medición.
const ignoreDecoratorMetadata: Plugin = {
  name: 'ignore-decorator-metadata',
  enforce: 'post',
  transform(code, id) {
    if (!id.endsWith('.ts')) return null;
    const guard = /typeof (\w+) === "undefined" \? Object : \1\b/g;
    return {
      code: code.replace(guard, '/* v8 ignore next */ $&'),
      map: null,
    };
  },
};

export default defineConfig({
  plugins: [tsconfigPaths(), ignoreDecoratorMetadata],
  test: {
    globals: true,
    root: './',
    include: ['**/*.spec.ts', '**/*.e2e-spec.ts'],
    globalSetup: ['./test/support/global-setup.ts'],
    setupFiles: ['./test/support/setup-env.ts'],
    // Los e2e comparten la misma base de datos: se ejecutan en serie
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 30_000,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.spec.ts'],
      reporter: ['text', 'text-summary'],
      thresholds: {
        lines: 100,
        statements: 100,
        functions: 100,
        branches: 100,
      },
    },
  },
});
