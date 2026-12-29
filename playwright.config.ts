import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  outputDir: 'test-results',
  // The production build, since that is what goes on the phone.
  webServer: {
    command: 'npm run build && npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: false,
  },
  use: { baseURL: 'http://localhost:4173', viewport: { width: 390, height: 844 } },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    {
      name: 'iphone-safari',
      use: { ...devices['iPhone 14'], browserName: 'webkit', viewport: { width: 390, height: 844 } },
    },
  ],
})
