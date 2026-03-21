/**
 * Lighthouse CI Configuration Template
 * 
 * Copy to: .lighthouserc.js or lighthouserc.json
 * 
 * Features:
 * - Performance budgets
 * - Multiple URL testing
 * - GitHub integration
 * - Artifact upload
 */

// ==========================================
// JavaScript Format (.lighthouserc.js)
// ==========================================
module.exports = {
  ci: {
    // ==========================================
    // Collect: Define what to test
    // ==========================================
    collect: {
      // URLs to test
      url: [
        'http://localhost:3000/',
        'http://localhost:3000/login',
        'http://localhost:3000/dashboard',
      ],
      
      // Command to start your server
      startServerCommand: 'npm run build && npm start',
      
      // Pattern to detect when server is ready
      startServerReadyPattern: 'started server on',
      
      // Number of runs per URL (for more stable results)
      numberOfRuns: 3,
      
      // Device emulation
      settings: {
        preset: 'desktop', // or 'mobile'
        // Chrome flags for CI
        chromeFlags: '--no-sandbox --headless --disable-gpu',
        // Throttling settings
        throttling: {
          cpuSlowdownMultiplier: 1,
          downloadThroughputKbps: 0,
          uploadThroughputKbps: 0,
        },
      },
    },

    // ==========================================
    // Assert: Define pass/fail criteria
    // ==========================================
    assert: {
      assertions: {
        // Overall scores (0-1)
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['error', { minScore: 0.9 }],
        'categories:seo': ['warn', { minScore: 0.9 }],
        'categories:pwa': 'off',

        // Core Web Vitals
        'first-contentful-paint': ['error', { maxNumericValue: 2000 }],
        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
        'total-blocking-time': ['error', { maxNumericValue: 300 }],
        'speed-index': ['warn', { maxNumericValue: 3000 }],
        'interactive': ['warn', { maxNumericValue: 3500 }],

        // Accessibility (specific audits)
        'color-contrast': 'error',
        'image-alt': 'error',
        'label': 'error',
        'tap-targets': 'warn',

        // Best practices
        'no-unload-listeners': 'error',
        'deprecations': 'error',
        'errors-in-console': 'error',
        'valid-source-maps': 'off',
      },
    },

    // ==========================================
    // Upload: Where to save results
    // ==========================================
    upload: {
      // Upload to temporary public storage (free)
      target: 'temporary-public-storage',
      
      // Or upload to your own Lighthouse CI server
      // target: 'lhci',
      // serverBaseUrl: 'https://your-lhci-server.com',
      // token: process.env.LHCI_TOKEN,
      
      // GitHub integration
      githubAppToken: process.env.LHCI_GITHUB_APP_TOKEN,
      
      // Ignore duplicate build history
      ignoreDuplicateBuildFailure: true,
    },

    // ==========================================
    // Wizard: For setting up the project
    // ==========================================
    wizard: {
      // Server command for local development
      serverCommand: 'npm run dev',
    },
  },
};

// ==========================================
// JSON Format (lighthouserc.json)
// ==========================================
/*
{
  "ci": {
    "collect": {
      "url": ["http://localhost:3000/"],
      "startServerCommand": "npm run build && npm start",
      "numberOfRuns": 3,
      "settings": {
        "preset": "desktop"
      }
    },
    "assert": {
      "assertions": {
        "categories:performance": ["error", { "minScore": 0.9 }],
        "categories:accessibility": ["error", { "minScore": 0.95 }],
        "categories:best-practices": ["error", { "minScore": 0.9 }],
        "categories:seo": ["warn", { "minScore": 0.9 }],
        "first-contentful-paint": ["error", { "maxNumericValue": 2000 }],
        "largest-contentful-paint": ["error", { "maxNumericValue": 2500 }],
        "cumulative-layout-shift": ["error", { "maxNumericValue": 0.1 }],
        "total-blocking-time": ["error", { "maxNumericValue": 300 }]
      }
    },
    "upload": {
      "target": "temporary-public-storage"
    }
  }
}
*/
