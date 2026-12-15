import { defineConfig } from 'vitest/config'
import { defineVitestProject } from '@nuxt/test-utils/config'

// Nuxt環境が要るテストは`test/nuxt/`に置く。Nuxtが生成するtsconfigはこのディレクトリだけを
// 型チェックの対象に含めるため、他の場所では`#components`などが型の上で解決できない。
export default defineConfig({
  test: {
    projects: [
      await defineVitestProject({
        test: {
          name: 'nuxt',
          include: ['test/nuxt/**/*.{test,spec}.ts'],
        },
      }),
    ],
  },
})
