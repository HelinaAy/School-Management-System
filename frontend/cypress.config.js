
import { defineConfig } from 'cypress';

export default defineConfig({
  expose: {
    apiUrl: 'http://localhost:5000/api',
    adminEmail: 'admin@school.com',
  },

  env: {
    adminPassword: process.env.CYPRESS_ADMIN_PASSWORD,
  },

  e2e: {
    baseUrl: 'http://localhost:5173',
    video: false,
    viewportWidth: 1366,
    viewportHeight: 800,
  },
});
