const nextJest = require('next/jest')

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files
  dir: './',
})

// Add any custom config to be passed to Jest
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@/components/(.*)$': '<rootDir>/components/$1',
    '^@/app/(.*)$': '<rootDir>/app/$1',
  },
  // e2e/ is Playwright's (`yarn test:e2e`), not Jest's — the two runners must
  // not pick up each other's specs. api/ has its own standalone jest setup
  // (node environment, run via `yarn test:api`) — keep those CommonJS Azure
  // Functions tests out of the jsdom/next-jest run.
  testPathIgnorePatterns: [
    '<rootDir>/.next/',
    '<rootDir>/node_modules/',
    '<rootDir>/e2e/',
    '<rootDir>/api/',
    // Local Claude Code worktrees live under .claude/ and carry their own copies of every spec.
    '<rootDir>/.claude/',
  ],
  collectCoverageFrom: [
    'app/**/*.{js,jsx,ts,tsx}',
    'components/**/*.{js,jsx,ts,tsx}',
    'src/**/*.{js,jsx,ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**',
  ],
}

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
// next/jest sets its own transformIgnorePatterns, so wrap it to let SWC compile
// the ESM-only @portabletext packages the Support Center renders with (everything else stays untransformed).
const ESM_PACKAGES = ['@portabletext/react', '@portabletext/toolkit', '@portabletext/types'];

module.exports = async () => {
  const config = await createJestConfig(customJestConfig)();
  config.transformIgnorePatterns = [
    `/node_modules/(?!(${ESM_PACKAGES.join('|')})/)`,
    ...config.transformIgnorePatterns.filter((p) => !p.includes('node_modules')),
  ];
  return config;
};