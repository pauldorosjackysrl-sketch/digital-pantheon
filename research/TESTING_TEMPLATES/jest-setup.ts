/**
 * Jest + React Testing Library Setup File
 * 
 * Copy to: src/__tests__/setup.ts or src/test/setup.ts
 * 
 * This file runs before each test file.
 */

import '@testing-library/jest-dom';
import { server } from './mocks/server';

// ==========================================
// MSW (Mock Service Worker) Setup
// ==========================================

// Establish API mocking before all tests
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));

// Reset any request handlers that we may add during the tests
afterEach(() => server.resetHandlers());

// Clean up after the tests are finished
afterAll(() => server.close());

// ==========================================
// Console Error/Warning Suppression (Optional)
// ==========================================

// Uncomment to suppress specific warnings in tests
// const originalError = console.error;
// beforeAll(() => {
//   console.error = (...args: any[]) => {
//     if (/Warning.*not wrapped in act/.test(args[0])) {
//       return;
//     }
//     originalError.call(console, ...args);
//   };
// });

// afterAll(() => {
//   console.error = originalError;
// });

// ==========================================
// Global Test Utilities
// ==========================================

// Extend expect with custom matchers if needed
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeWithinRange(floor: number, ceiling: number): R;
    }
  }
}

// Custom matchers example
expect.extend({
  toBeWithinRange(received: number, floor: number, ceiling: number) {
    const pass = received >= floor && received <= ceiling;
    if (pass) {
      return {
        message: () =>
          `expected ${received} not to be within range ${floor} - ${ceiling}`,
        pass: true,
      };
    } else {
      return {
        message: () =>
          `expected ${received} to be within range ${floor} - ${ceiling}`,
        pass: false,
      };
    }
  },
});
