# Recommended QA Automation Repositories

> **Version:** 1.0.0  
> **Last Updated:** 2025-03-20  
> **Author:** 🛰️ Hermes — Research & Intelligence

This document lists the best open-source repositories for QA automation that agents can clone as reference implementations.

---

## Frontend Testing

### 1. Testing Library Examples
**Repository:** `testing-library/react-testing-library`  
**URL:** https://github.com/testing-library/react-testing-library  
**Stars:** 18k+  
**Why Clone:** Official examples of user-centric testing patterns

```bash
git clone https://github.com/testing-library/react-testing-library.git
```

**Key Files:**
- `examples/` - Real-world usage patterns
- `src/__tests__/` - Internal test examples
- `docs/` - Documentation with code samples

---

### 2. Playwright Examples
**Repository:** `microsoft/playwright`  
**URL:** https://github.com/microsoft/playwright  
**Stars:** 70k+  
**Why Clone:** Industry-standard E2E testing patterns

```bash
git clone https://github.com/microsoft/playwright.git
```

**Key Files:**
- `examples/` - TodoMVC, Electron, Android examples
- `tests/` - Playwright's own test suite
- `docs/src/` - Comprehensive documentation

---

### 3. Cypress Real World App
**Repository:** `cypress-io/cypress-realworld-app`  
**URL:** https://github.com/cypress-io/cypress-realworld-app  
**Stars:** 5k+  
**Why Clone:** Full-stack testing example with best practices

```bash
git clone https://github.com/cypress-io/cypress-realworld-app.git
```

**Key Files:**
- `cypress/` - E2E and component tests
- `data/` - Test data and database seeding
- `.github/workflows/` - CI/CD examples

---

## API Testing

### 4. Jest + Supertest Starter
**Repository:** `visionmedia/supertest`  
**URL:** https://github.com/visionmedia/supertest  
**Stars:** 16k+  
**Why Clone:** Express API testing patterns

```bash
git clone https://github.com/visionmedia/supertest.git
```

**Key Files:**
- `test/` - Comprehensive test examples
- `example.js` - Basic usage

---

### 5. MSW (Mock Service Worker) Examples
**Repository:** `mswjs/examples`  
**URL:** https://github.com/mswjs/examples  
**Stars:** 2k+  
**Why Clone:** Modern API mocking patterns

```bash
git clone https://github.com/mswjs/examples.git
```

**Key Files:**
- `examples/` - REST, GraphQL, WebSocket examples
- Various framework integrations (React, Vue, Svelte)

---

### 6. Pact Contract Testing Examples
**Repository:** `pact-foundation/pact-js`  
**URL:** https://github.com/pact-foundation/pact-js  
**Stars:** 1.5k+  
**Why Clone:** Consumer-driven contract testing

```bash
git clone https://github.com/pact-foundation/pact-js.git
```

**Key Files:**
- `examples/` - NestJS, Express, GraphQL examples
- `src/` - Core implementation patterns

---

## Security Testing

### 7. OWASP ZAP Automation
**Repository:** `zaproxy/zaproxy`  
**URL:** https://github.com/zaproxy/zaproxy  
**Stars:** 13k+  
**Why Clone:** Industry-standard security scanning

```bash
git clone https://github.com/zaproxy/zaproxy.git
```

**Key Files:**
- `docker/` - Container configurations
- `zap/src/` - Core automation APIs

---

### 8. OWASP NodeGoat
**Repository:** `OWASP/NodeGoat`  
**URL:** https://github.com/OWASP/NodeGoat  
**Stars:** 1.8k+  
**Why Clone:** Deliberately vulnerable app for learning security testing

```bash
git clone https://github.com/OWASP/NodeGoat.git
```

**Key Files:**
- `test/` - Security test examples
- `app/` - Vulnerable code patterns to test against
- `artifacts/` - CI/CD security scanning examples

---

## Performance Testing

### 9. Lighthouse CI Examples
**Repository:** `GoogleChrome/lighthouse-ci`  
**URL:** https://github.com/GoogleChrome/lighthouse-ci  
**Stars:** 7k+  
**Why Clone:** Automated performance monitoring

```bash
git clone https://github.com/GoogleChrome/lighthouse-ci.git
```

**Key Files:**
- `docs/` - Configuration examples
- `packages/` - CLI and server implementations
- `examples/` - Integration examples

---

### 10. k6 Load Testing Examples
**Repository:** `grafana/k6`  
**URL:** https://github.com/grafana/k6  
**Stars:** 26k+  
**Why Clone:** Modern load testing with JavaScript

```bash
git clone https://github.com/grafana/k6.git
```

**Key Files:**
- `samples/` - Load testing scripts
- `examples/` - Real-world scenarios
- `js/` - JavaScript API examples

---

## CI/CD & DevOps

### 11. GitHub Actions Examples
**Repository:** `actions/starter-workflows`  
**URL:** https://github.com/actions/starter-workflows  
**Stars:** 9k+  
**Why Clone:** Official GitHub Actions templates

```bash
git clone https://github.com/actions/starter-workflows.git
```

**Key Files:**
- `ci/` - CI workflow templates
- `code-scanning/` - Security scanning workflows
- `deployments/` - Deployment workflows

---

### 12. Awesome Testing
**Repository:** `TheJambo/awesome-testing`  
**URL:** https://github.com/TheJambo/awesome-testing  
**Stars:** 4k+  
**Why Clone:** Curated list of testing resources

```bash
git clone https://github.com/TheJambo/awesome-testing.git
```

---

## Full Stack Testing Templates

### 13. Next.js Testing Examples
**Repository:** `vercel/next.js`  
**URL:** https://github.com/vercel/next.js  
**Stars:** 128k+  
**Why Clone:** Official Next.js testing patterns

```bash
git clone https://github.com/vercel/next.js.git
```

**Key Files:**
- `examples/` - Testing library, Cypress, Playwright examples
- `test/` - Next.js internal tests
- `docs/` - Testing documentation

---

### 14. Real World Testing App (Full Stack)
**Repository:** `testing-workshop-testing-cookbook/testing-workshop`  
**URL:** https://github.com/testing-workshop-testing-cookbook/testing-workshop  
**Why Clone:** Workshop-style comprehensive testing course

```bash
git clone https://github.com/testing-workshop-testing-cookbook/testing-workshop.git
```

---

### 15. Clean Architecture Node.js
**Repository:** `zharkov-eu/testing-clean-architecture`  
**URL:** https://github.com/zharkov-eu/testing-clean-architecture  
**Why Clone:** Clean architecture with comprehensive tests

```bash
git clone https://github.com/zharkov-eu/testing-clean-architecture.git
```

---

## Visual Regression Testing

### 16. Chromatic Examples
**Repository:** `chromaui/chromatic-cli`  
**URL:** https://github.com/chromaui/chromatic-cli  
**Stars:** 800+  
**Why Clone:** Storybook visual testing integration

```bash
git clone https://github.com/chromaui/chromatic-cli.git
```

---

### 17. Storybook Testing Examples
**Repository:** `storybookjs/testing-react`  
**URL:** https://github.com/storybookjs/testing-react  
**Stars:** 1.5k+  
**Why Clone:** Component testing with Storybook

```bash
git clone https://github.com/storybookjs/testing-react.git
```

---

## Quick Clone All Script

```bash
#!/bin/bash
# clone-qa-repos.sh
# Clone all recommended QA repositories

REPOS_DIR="./qa-reference-repos"
mkdir -p "$REPOS_DIR"
cd "$REPOS_DIR"

# Frontend Testing
git clone --depth 1 https://github.com/testing-library/react-testing-library.git
git clone --depth 1 https://github.com/microsoft/playwright.git
git clone --depth 1 https://github.com/cypress-io/cypress-realworld-app.git

# API Testing
git clone --depth 1 https://github.com/visionmedia/supertest.git
git clone --depth 1 https://github.com/mswjs/examples.git
git clone --depth 1 https://github.com/pact-foundation/pact-js.git

# Security Testing
git clone --depth 1 https://github.com/zaproxy/zaproxy.git
git clone --depth 1 https://github.com/OWASP/NodeGoat.git

# Performance Testing
git clone --depth 1 https://github.com/GoogleChrome/lighthouse-ci.git
git clone --depth 1 https://github.com/grafana/k6.git

# CI/CD
git clone --depth 1 https://github.com/actions/starter-workflows.git

# Full Stack
git clone --depth 1 https://github.com/vercel/next.js.git

echo "All repositories cloned to $REPOS_DIR"
```

---

## Repository Summary Table

| Category | Repository | Priority | Size |
|----------|------------|----------|------|
| Frontend | react-testing-library | ⭐⭐⭐ High | ~2MB |
| Frontend | playwright | ⭐⭐⭐ High | ~50MB |
| Frontend | cypress-realworld-app | ⭐⭐⭐ High | ~10MB |
| API | supertest | ⭐⭐⭐ High | ~1MB |
| API | msw-examples | ⭐⭐⭐ High | ~5MB |
| API | pact-js | ⭐⭐ Medium | ~10MB |
| Security | NodeGoat | ⭐⭐⭐ High | ~5MB |
| Performance | lighthouse-ci | ⭐⭐⭐ High | ~20MB |
| Performance | k6 | ⭐⭐⭐ High | ~30MB |
| CI/CD | starter-workflows | ⭐⭐⭐ High | ~5MB |
| Full Stack | next.js | ⭐⭐⭐ High | ~100MB |

---

## How to Use These Repositories

1. **Clone relevant repos** for your current project type
2. **Study the test structure** in each repository
3. **Copy patterns** that match your needs
4. **Run their tests** to understand expected behavior
5. **Reference configurations** for tools like Jest, ESLint, Prettier

---

*Last updated: March 2025*
