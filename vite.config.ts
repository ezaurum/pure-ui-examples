import { defineConfig } from 'vitest/config'

export default defineConfig({
  base: './',
  server: { host: '0.0.0.0', port: 5173 },
  test: {
    include: ['src/**/*.test.ts'],
    // 결과를 파일로 남겨 예시 쪽에서 같이 보여 준다
    reporters: ['default', 'json'],
    outputFile: { json: 'src/test-results.json' },
  },
})
