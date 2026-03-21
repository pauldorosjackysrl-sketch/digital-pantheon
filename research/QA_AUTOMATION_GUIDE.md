# QA Automation Guide for Agents

> **Version:** 1.0.0  
> **Last Updated:** 2025-03-20  
> **Author:** 🛰️ Hermes — Research & Intelligence  
> **Status:** 🟢 Active

---

## Executive Summary

This guide provides a comprehensive framework for implementing QA automation across different project types. It covers testing patterns, CI/CD integration, security testing, and performance monitoring that agents should follow when delivering production-ready code.

---

## 1. Testing Pyramid

```
                    ╱╲
                   ╱  ╲
                  ╱ E2E╲          ← Few tests, slow, expensive
                 ╱────────╲           (Critical user journeys)
                ╱Integration╲     ← Medium tests, moderate speed
               ╱──────────────╲       (Feature-level testing)
              ╱    Unit Tests    ╲  ← Many tests, fast, cheap
             ╱────────────────────╲    (Component/hook testing)
```

### The Testing Pyramid Principles

| Level | % of Tests | Speed | Cost | Purpose |
|-------|-----------|-------|------|---------|
| **Unit Tests** | 70% | ⚡ <100ms | 💰 Low | Test isolated functions, hooks, utilities |
| **Integration Tests** | 20% | ⚡⚡ 100ms-1s | 💰💰 Medium | Test component interactions, data flow |
| **E2E Tests** | 10% | 🐢 1s-30s | 💰💰💰 High | Test complete user workflows |

### Key Philosophy

> **"Test behavior, not implementation"** — Focus on what users see and do, not internal component states or methods.

---

## 2. Required Testing by Project Type

### Web Apps (React/Next.js/Vue)

| Test Type | Tool | Priority | Coverage Target |
|-----------|------|----------|-----------------|
| ✅ Unit tests | Jest/Vitest | Required | 70%+ |
| ✅ Component tests | React Testing Library | Required | 60%+ |
| ✅ Integration tests | RTL + MSW | Required | Key flows |
| ✅ E2E tests | Playwright | Required | Critical paths |
| ✅ Accessibility | axe-core + Lighthouse | Required | 0 violations |
| ✅ Visual regression | Chromatic/Percy | Recommended | UI components |
| ⭕ Cross-browser | Playwright | Recommended | Chrome, Firefox, Safari |

**Required File Structure:**
```
src/
├── components/
│   ├── Button.tsx
│   └── Button.test.tsx          # Co-located tests
├── hooks/
│   ├── useAuth.ts
│   └── useAuth.test.ts
├── utils/
│   ├── formatters.ts
│   └── __tests__/
│       └── formatters.test.ts   # Alternative: __tests__ folders
└── e2e/
    ├── auth.spec.ts             # E2E specs
    └── checkout.spec.ts
```

### Mobile Apps (React Native/Flutter)

| Test Type | Tool | Priority | Notes |
|-----------|------|----------|-------|
| ✅ Unit tests | Jest | Required | Business logic |
| ✅ Component tests | React Native Testing Library | Required | Screen components |
| ✅ E2E critical flows | Detox/Maestro | Required | Login, checkout, core flows |
| ✅ Touch gesture testing | Native driver tests | Required | Swipes, pinches, scrolls |
| ✅ Performance | Flipper/Reactotron | Recommended | Render times |
| ⭕ Snapshot tests | Jest | Optional | Use sparingly |

**Mobile-Specific Considerations:**
- Test on both iOS and Android simulators
- Verify touch targets (min 44x44dp/pt)
- Test orientation changes
- Test with accessibility features (screen readers)
- Test offline behavior

### APIs (REST/GraphQL)

| Test Type | Tool | Priority | Coverage Target |
|-----------|------|----------|-----------------|
| ✅ Unit tests | Jest/Vitest | Required | 80%+ business logic |
| ✅ Integration tests | Supertest/Apollo Testing | Required | All endpoints |
| ✅ Contract tests | Pact | Required | Consumer-driven contracts |
| ✅ Load tests | k6/Artillery | Recommended | Baseline performance |
| ⭕ Fuzz tests | fast-check | Optional | Input validation |

**API Test Categories:**

1. **Happy Path Tests** (40%)
   - Valid requests return expected data
   - Status codes: 200, 201, 204
   - Response schema validation

2. **Error Handling Tests** (30%)
   - 400 Bad Request for invalid input
   - 401/403 for auth failures
   - 404 for missing resources
   - 500 for server errors

3. **Edge Cases & Boundaries** (20%)
   - Empty payloads
   - Maximum payload sizes
   - Unicode/special characters
   - Pagination limits

4. **Security Tests** (10%)
   - SQL injection attempts
   - XSS payloads
   - Auth bypass attempts
   - Rate limiting

---

## 3. Test File Structure

### Naming Conventions

```
# Unit/Integration Tests
ComponentName.test.tsx
ComponentName.spec.tsx
*.unit.test.ts
*.integration.test.ts

# E2E Tests
e2e/
├── auth.spec.ts
├── checkout.spec.ts
└── smoke.spec.ts

# Test Utilities
__tests__/
├── setup.ts
├── mocks/
│   ├── server.ts
│   └── handlers.ts
└── utils/
    └── test-utils.tsx
```

### Test Organization Pattern (AAA)

```typescript
// ✅ Good: Arrange-Act-Assert pattern
describe('LoginForm', () => {
  it('should display error for invalid credentials', async () => {
    // Arrange
    const user = userEvent.setup();
    render(<LoginForm />);
    
    // Act
    await user.type(screen.getByLabelText(/email/i), 'invalid@example.com');
    await user.type(screen.getByLabelText(/password/i), 'wrongpass');
    await user.click(screen.getByRole('button', { name: /sign in/i }));
    
    // Assert
    expect(await screen.findByText(/invalid credentials/i)).toBeInTheDocument();
  });
});
```

### Mock Service Worker Setup

```typescript
// mocks/handlers.ts
import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('/api/user', () => {
    return HttpResponse.json({
      id: '1',
      name: 'John Doe',
      email: 'john@example.com'
    });
  }),
  
  http.post('/api/login', async ({ request }) => {
    const body = await request.json();
    if (body.email === 'valid@test.com') {
      return HttpResponse.json({ token: 'valid-jwt' });
    }
    return HttpResponse.json(
      { error: 'Invalid credentials' },
      { status: 401 }
    );
  }),
];
```

---

## 4. CI/CD Testing Pipeline

### GitHub Actions Workflow Template

```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  NODE_VERSION: '20'
  COVERAGE_THRESHOLD: 70

jobs:
  # ==========================================
  # 1. Code Quality Checks
  # ==========================================
  lint-and-format:
    name: 🔍 Lint & Format
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run ESLint
        run: npm run lint
      
      - name: Check Prettier formatting
        run: npm run format:check
      
      - name: TypeScript type check
        run: npm run type-check

  # ==========================================
  # 2. Unit & Integration Tests
  # ==========================================
  unit-tests:
    name: 🧪 Unit & Integration Tests
    runs-on: ubuntu-latest
    needs: lint-and-format
    strategy:
      matrix:
        node-version: [18, 20, 22]
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js ${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node-version }}
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests with coverage
        run: npm run test:coverage -- --coverageThreshold.global.lines=${{ env.COVERAGE_THRESHOLD }}
      
      - name: Upload coverage to Codecov
        uses: codecov/codecov-action@v4
        with:
          files: ./coverage/lcov.info
          fail_ci_if_error: true

  # ==========================================
  # 3. E2E Tests (Playwright)
  # ==========================================
  e2e-tests:
    name: 🎭 E2E Tests (Playwright)
    runs-on: ubuntu-latest
    needs: unit-tests
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Install Playwright browsers
        run: npx playwright install --with-deps chromium
      
      - name: Build application
        run: npm run build
      
      - name: Run Playwright tests
        run: npm run test:e2e
      
      - name: Upload Playwright report
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: playwright-report/

  # ==========================================
  # 4. Security Scanning
  # ==========================================
  security-scan:
    name: 🔒 Security Scan
    runs-on: ubuntu-latest
    needs: lint-and-format
    steps:
      - uses: actions/checkout@v4
      
      - name: Run npm audit
        run: npm audit --audit-level=high
        continue-on-error: false
      
      - name: Run OWASP Dependency-Check
        uses: dependency-check/Dependency-Check_Action@main
        with:
          project: 'my-project'
          path: '.'
          format: 'ALL'
      
      - name: Upload OWASP report
        uses: actions/upload-artifact@v4
        with:
          name: dependency-check-report
          path: reports/

  # ==========================================
  # 5. Performance Testing (Lighthouse CI)
  # ==========================================
  lighthouse-ci:
    name: ⚡ Lighthouse CI
    runs-on: ubuntu-latest
    needs: e2e-tests
    steps:
      - uses: actions/checkout@v4
      
      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Install Lighthouse CI
        run: npm install -g @lhci/cli@0.14.x
      
      - name: Build application
        run: npm run build
      
      - name: Run Lighthouse CI
        run: lhci autorun
        env:
          LHCI_GITHUB_APP_TOKEN: ${{ secrets.LHCI_GITHUB_APP_TOKEN }}

  # ==========================================
  # 6. Build & Deploy (Production)
  # ==========================================
  deploy:
    name: 🚀 Deploy to Production
    runs-on: ubuntu-latest
    needs: [unit-tests, e2e-tests, security-scan]
    if: github.ref == 'refs/heads/main'
    environment:
      name: production
      url: https://your-app.com
    steps:
      - uses: actions/checkout@v4
      
      - name: Deploy to Vercel/Netlify
        run: |
          # Your deployment commands here
          echo "Deploying to production..."
```

### Pre-commit Hooks (Husky + lint-staged)

```json
// .lintstagedrc.json
{
  "*.{ts,tsx}": [
    "eslint --fix",
    "prettier --write",
    "bash -c 'tsc --noEmit'"
  ],
  "*.{js,jsx}": [
    "eslint --fix",
    "prettier --write"
  ],
  "*.{json,md,yml,yaml}": [
    "prettier --write"
  ]
}
```

```json
// .husky/pre-commit
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

npx lint-staged
npm run test:changed
```

---

## 5. Agent Testing Checklist

### Before Marking Task Complete

#### ✅ Code Quality Verification
- [ ] **ESLint passes** with zero errors (`npm run lint`)
- [ ] **TypeScript compiles** without errors (`npm run type-check`)
- [ ] **Prettier formatting** is consistent (`npm run format:check`)
- [ ] **No `console.log` statements** in production code
- [ ] **No `debugger` statements** remaining

#### ✅ Unit & Integration Tests
- [ ] **New code has tests** written alongside implementation
- [ ] **Tests follow AAA pattern** (Arrange-Act-Assert)
- [ ] **Tests use user-centric queries** (getByRole, getByLabelText)
- [ ] **No implementation detail testing** (avoid testing internals)
- [ ] **Mock external dependencies** using MSW for API calls
- [ ] **Coverage threshold met** (minimum 70% for web, 80% for APIs)

#### ✅ E2E Tests
- [ ] **Critical paths tested** (login, checkout, key workflows)
- [ ] **Tests use stable selectors** (data-testid attributes)
- [ ] **Tests are isolated** (no shared state between tests)
- [ ] **Tests run reliably** (pass 3 consecutive runs locally)
- [ ] **Screenshots/videos configured** for CI debugging

#### ✅ API Tests (if applicable)
- [ ] **All endpoints have tests** (happy path + errors)
- [ ] **Status codes verified** (200, 201, 400, 401, 404, 500)
- [ ] **Response schemas validated** (JSON schema or TypeScript types)
- [ ] **Auth flows tested** (token refresh, invalid tokens)
- [ ] **Rate limiting tested** (if implemented)

#### ✅ Security Verification
- [ ] **npm audit passes** (no high/critical vulnerabilities)
- [ ] **No secrets in code** (use environment variables)
- [ ] **Input validation implemented** (sanitization, validation)
- [ ] **OWASP Top 10 considered** for the feature

#### ✅ Performance Checks
- [ ] **No unnecessary re-renders** (React DevTools Profiler)
- [ ] **Bundle size impact** checked (if adding dependencies)
- [ ] **Lighthouse score** maintained (90+ for performance)
- [ ] **Core Web Vitals** within thresholds:
  - LCP (Largest Contentful Paint) < 2.5s
  - FID (First Input Delay) < 100ms
  - CLS (Cumulative Layout Shift) < 0.1

#### ✅ Documentation
- [ ] **README updated** (if adding new commands or setup steps)
- [ ] **Component docs** updated (Storybook/MDX if applicable)
- [ ] **API docs updated** (if changing endpoints)
- [ ] **Changelog updated** (for user-facing changes)

#### ✅ Manual Verification
- [ ] **Feature works in browser** (manual smoke test)
- [ ] **Mobile responsive** (test on mobile viewport)
- [ ] **Accessibility checked** (keyboard navigation, screen reader)
- [ ] **Cross-browser verified** (Chrome, Firefox, Safari if required)

### Final Pre-Submission Command

Run this locally before marking complete:

```bash
# Full verification suite
npm run lint && \
npm run type-check && \
npm run test:coverage && \
npm run build && \
npm run test:e2e
```

---

## 6. Recommended Tools Summary

| Category | Primary | Alternatives |
|----------|---------|--------------|
| **Unit Testing** | Jest, Vitest | Mocha, Jasmine |
| **Component Testing** | React Testing Library | Enzyme (legacy) |
| **E2E Testing** | Playwright | Cypress, Selenium |
| **API Testing** | Supertest + Jest | Postman, REST Assured |
| **Contract Testing** | Pact | Spring Cloud Contract |
| **Load Testing** | k6 | Artillery, Locust |
| **Security Scanning** | OWASP ZAP | Snyk, SonarQube |
| **Dependency Audit** | npm audit | Snyk, Dependabot |
| **Performance** | Lighthouse CI | WebPageTest, GTmetrix |
| **Visual Regression** | Chromatic | Percy, Applitools |
| **Coverage** | Jest built-in | Istanbul, nyc |
| **Linting** | ESLint | TSLint (deprecated) |
| **Formatting** | Prettier | dprint |

---

## 7. Common Anti-Patterns to Avoid

### ❌ Testing Implementation Details
```typescript
// BAD: Testing internal state
expect(component.state('isOpen')).toBe(true);

// GOOD: Testing user-visible behavior
expect(screen.getByText('Modal Title')).toBeVisible();
```

### ❌ Brittle Selectors
```typescript
// BAD: Tied to DOM structure
screen.getByTestId('div > span.button');

// GOOD: User-facing or stable selectors
screen.getByRole('button', { name: /submit/i });
screen.getByTestId('submit-button');
```

### ❌ Test Interdependence
```typescript
// BAD: Tests depend on each other
test('creates user', () => { /* creates user */ });
test('updates user', () => { /* assumes user exists */ });

// GOOD: Each test is self-contained
test('creates and updates user', () => {
  // Create user
  // Update user
  // Cleanup
});
```

### ❌ Testing Third-Party Libraries
```typescript
// BAD: Don't test library internals
test('lodash works', () => {
  expect(_.debounce).toBeDefined(); // Library's job
});

// GOOD: Test your integration with the library
test('search debounces correctly', () => {
  // Test YOUR debounced search behavior
});
```

---

## 8. Quick Reference Commands

```bash
# Testing
npm test                    # Run all tests
npm run test:watch          # Watch mode
npm run test:coverage       # With coverage report
npm run test:changed        # Only changed files
npm run test:e2e            # Playwright tests
npm run test:e2e:ui         # Playwright with UI

# Code Quality
npm run lint                # ESLint
npm run lint:fix            # ESLint with auto-fix
npm run format              # Prettier write
npm run format:check        # Prettier check
npm run type-check          # TypeScript check

# Security
npm audit                   # Check vulnerabilities
npm audit fix               # Auto-fix issues
npm outdated                # Check outdated packages

# Performance
npm run lighthouse          # Run Lighthouse CI
npm run analyze             # Bundle analyzer
```

---

## References

- [React Testing Library Best Practices](https://testing-library.com/docs/react-testing-library/intro/)
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)
- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [OWASP Testing Guide](https://owasp.org/www-project-web-security-testing-guide/)
- [Lighthouse CI Documentation](https://github.com/GoogleChrome/lighthouse-ci)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)

---

*This guide is a living document. Update it as testing practices evolve.*
