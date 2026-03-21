/**
 * Jest Configuration Template
 * 
 * Copy to: jest.config.js or jest.config.ts
 * 
 * Features:
 * - TypeScript support via ts-jest
 * - Path mapping for clean imports
 * - Coverage thresholds
 * - Module mocking for CSS/assets
 * - React Testing Library setup
 */

module.exports = {
  // Use ts-jest for TypeScript files
  preset: 'ts-jest',
  
  // Test environment (jsdom for DOM testing, node for API testing)
  testEnvironment: 'jsdom',
  
  // Root directories for test discovery
  roots: ['<rootDir>/src'],
  
  // Test file patterns
  testMatch: [
    '**/__tests__/**/*.[jt]s?(x)',
    '**/?(*.)+(spec|test).[jt]s?(x)',
  ],
  
  // Module file extensions
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json'],
  
  // Path aliases matching tsconfig.json
  moduleNameMapper: {
    // Handle CSS imports (mock with empty object)
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    
    // Handle static assets
    '\\.(jpg|jpeg|png|gif|webp|svg)$': '<rootDir>/src/__mocks__/fileMock.js',
    
    // Path aliases (update to match your tsconfig.json)
    '^@/(.*)$': '<rootDir>/src/$1',
    '^@components/(.*)$': '<rootDir>/src/components/$1',
    '^@utils/(.*)$': '<rootDir>/src/utils/$1',
    '^@hooks/(.*)$': '<rootDir>/src/hooks/$1',
  },
  
  // Setup files to run before tests
  setupFilesAfterEnv: ['<rootDir>/src/__tests__/setup.ts'],
  
  // Transform configuration
  transform: {
    '^.+\\.tsx?$': ['ts-jest', {
      tsconfig: {
        // Ensure JSX is preserved for React 18+
        jsx: 'react-jsx',
      },
    }],
  },
  
  // Files to ignore in coverage
  coveragePathIgnorePatterns: [
    '/node_modules/',
    '/__tests__/',
    '/__mocks__/',
    '/dist/',
    '/build/',
    '\\.d\\.ts$',
    '\\.stories\\.(ts|tsx)$',
    '\\.config\\.(ts|js)$',
  ],
  
  // Coverage thresholds - adjust based on project requirements
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70,
    },
  },
  
  // Coverage reporters
  coverageReporters: ['text', 'text-summary', 'lcov', 'html'],
  
  // Collect coverage from
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/index.ts',
    '!src/**/*.stories.{ts,tsx}',
  ],
  
  // Clear mocks between tests
  clearMocks: true,
  
  // Restore mocks after each test
  restoreMocks: true,
  
  // Verbose output
  verbose: true,
  
  // Fail tests on console errors/warnings (optional)
  // errorOnDeprecated: true,
  
  // Maximum workers (use 50% of available CPUs)
  maxWorkers: '50%',
  
  // Test timeout (10 seconds default)
  testTimeout: 10000,
  
  // Watch plugins for better development experience
  watchPlugins: [
    'jest-watch-typeahead/filename',
    'jest-watch-typeahead/testname',
  ],
};
