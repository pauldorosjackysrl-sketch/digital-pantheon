/**
 * MSW (Mock Service Worker) Server Setup
 * 
 * Copy to: src/__tests__/mocks/server.ts
 * 
 * This creates the mock server for Node.js test environment.
 */

import { setupServer } from 'msw/node';
import { handlers } from './handlers';

// Create the MSW server with all handlers
export const server = setupServer(...handlers);
