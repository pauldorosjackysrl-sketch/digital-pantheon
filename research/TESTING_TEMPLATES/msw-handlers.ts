/**
 * MSW (Mock Service Worker) Handlers Template
 * 
 * Copy to: src/__tests__/mocks/handlers.ts
 * 
 * Define your API mocks here. Organize by domain/feature.
 */

import { http, HttpResponse, delay } from 'msw';

// ==========================================
// Types for Mock Data
// ==========================================

interface User {
  id: string;
  email: string;
  name: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  token: string;
  user: User;
}

// ==========================================
// Mock Data
// ==========================================

const mockUsers: User[] = [
  { id: '1', email: 'john@example.com', name: 'John Doe' },
  { id: '2', email: 'jane@example.com', name: 'Jane Smith' },
];

// ==========================================
// Auth Handlers
// ==========================================

const authHandlers = [
  // POST /api/login - Login endpoint
  http.post('/api/login', async ({ request }) => {
    const body = (await request.json()) as LoginRequest;
    
    // Simulate network delay
    await delay(100);
    
    // Validate credentials
    const user = mockUsers.find((u) => u.email === body.email);
    
    if (!user || body.password !== 'password123') {
      return HttpResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }
    
    const response: LoginResponse = {
      token: `mock-jwt-token-${user.id}`,
      user,
    };
    
    return HttpResponse.json(response, { status: 200 });
  }),

  // POST /api/logout - Logout endpoint
  http.post('/api/logout', () => {
    return HttpResponse.json({ success: true }, { status: 200 });
  }),

  // GET /api/me - Get current user
  http.get('/api/me', ({ request }) => {
    const authHeader = request.headers.get('Authorization');
    
    if (!authHeader?.startsWith('Bearer ')) {
      return HttpResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    return HttpResponse.json(mockUsers[0], { status: 200 });
  }),
];

// ==========================================
// User Handlers
// ==========================================

const userHandlers = [
  // GET /api/users - List users
  http.get('/api/users', () => {
    return HttpResponse.json(mockUsers, { status: 200 });
  }),

  // GET /api/users/:id - Get single user
  http.get('/api/users/:id', ({ params }) => {
    const { id } = params;
    const user = mockUsers.find((u) => u.id === id);
    
    if (!user) {
      return HttpResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    
    return HttpResponse.json(user, { status: 200 });
  }),

  // POST /api/users - Create user
  http.post('/api/users', async ({ request }) => {
    const body = (await request.json()) as Omit<User, 'id'>;
    
    const newUser: User = {
      id: String(mockUsers.length + 1),
      ...body,
    };
    
    mockUsers.push(newUser);
    
    return HttpResponse.json(newUser, { status: 201 });
  }),

  // PUT /api/users/:id - Update user
  http.put('/api/users/:id', async ({ params, request }) => {
    const { id } = params;
    const body = (await request.json()) as Partial<User>;
    
    const userIndex = mockUsers.findIndex((u) => u.id === id);
    
    if (userIndex === -1) {
      return HttpResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    
    mockUsers[userIndex] = { ...mockUsers[userIndex], ...body };
    
    return HttpResponse.json(mockUsers[userIndex], { status: 200 });
  }),

  // DELETE /api/users/:id - Delete user
  http.delete('/api/users/:id', ({ params }) => {
    const { id } = params;
    const userIndex = mockUsers.findIndex((u) => u.id === id);
    
    if (userIndex === -1) {
      return HttpResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }
    
    mockUsers.splice(userIndex, 1);
    
    return HttpResponse.json({ success: true }, { status: 200 });
  }),
];

// ==========================================
// Error/Edge Case Handlers
// ==========================================

const errorHandlers = [
  // Simulate server error
  http.get('/api/error', () => {
    return HttpResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }),

  // Simulate network error
  http.get('/api/network-error', () => {
    return HttpResponse.error();
  }),

  // Simulate slow response
  http.get('/api/slow', async () => {
    await delay(5000);
    return HttpResponse.json({ data: 'slow response' });
  }),
];

// ==========================================
// Export All Handlers
// ==========================================

export const handlers = [
  ...authHandlers,
  ...userHandlers,
  ...errorHandlers,
];

// Export individual handler groups for selective testing
export { authHandlers, userHandlers, errorHandlers };
