module.exports = {
  testEnvironment: 'node',
  setupFiles: ['<rootDir>/src/tests/setup-env.js'],
  testMatch: ['**/src/tests/**/*.test.js'],
  testTimeout: 30000,
  verbose: true,
};