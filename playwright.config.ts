import {defineConfig} from '@playwright/test';
const baseURL = 'http://localhost:4200';
export default defineConfig({
  testDir: 'tests',
  use: {baseURL, channel: 'msedge'},
  webServer: {command: 'node node_modules/@angular/cli/bin/ng.js serve', url: baseURL, reuseExistingServer: true},
});
