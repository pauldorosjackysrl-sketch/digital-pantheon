# Fleet Branch & QA Protocol

**Status:** ACTIVE  
**Created:** 2026-03-21  
**Applies to:** All fleet projects in `/data/repos/`

---

## 🌿 Branch Strategy (Git Flow)

```
main (production-ready)
  ↑
qa/* (QA testing branches)
  ↑
feature/* (agent work branches)
```

### Branch Naming Convention

| Prefix | Purpose | Example |
|--------|---------|---------|
| `feature/` | New features or enhancements | `feature/aphrodite-design-fixes` |
| `qa/` | QA testing branches | `qa/talos-review-design-fixes` |
| `hotfix/` | Critical production fixes | `hotfix/athena-security-patch` |
| `docs/` | Documentation updates | `docs/thoth-fleet-protocol` |

---

## 🔄 Workflow

### 1. Feature Development

```bash
# 1. Kronos spawns agent (e.g., Zeus)
# 2. Agent creates feature branch

git checkout -b feature/zeus-design-implementation
git push -u origin feature/zeus-design-implementation

# 3. Agent implements changes
# 4. Agent commits with descriptive messages
git add .
git commit -m "feat: apply Aphrodite's 7 design enhancements

- Fix sidebar nav inline styles
- Add card entrance animations
- Implement multi-layer shadows
- Enhance header hierarchy
- Fix bronze text contrast
- Add load bar micro-interactions
- Improve responsive grid"

git push
```

### 2. QA Review

```bash
# 5. Kronos spawns TALOS for QA
git checkout -b qa/talos-design-review origin/feature/zeus-design-implementation

# 6. TALOS reviews:
#    - Code quality
#    - Accessibility (WCAG)
#    - Performance impact
#    - Design fidelity to Aphrodite's spec
#    - No regressions

# 7. TALOS reports back to Kronos
```

### 3. Approval & Merge

```bash
# 8. If TALOS approves:
git checkout main
git merge qa/talos-design-review --no-ff -m "feat: design enhancements (approved by TALOS)"
git push

# 9. Cleanup branches
git branch -d feature/zeus-design-implementation
git branch -d qa/talos-design-review
git push origin --delete feature/zeus-design-implementation qa/talos-design-review
```

### 4. If QA Fails

```bash
# TALOS reports issues → Kronos → Back to Zeus
git checkout feature/zeus-design-implementation
# Fix issues → commit → push
# Loop back to QA step
```

---

## ✅ QA Checklist (TALOS)

### Code Quality
- [ ] No console errors
- [ ] No TypeScript errors
- [ ] Follows project conventions
- [ ] Proper error handling
- [ ] No hardcoded values

### Accessibility
- [ ] WCAG AA compliance (4.5:1 contrast)
- [ ] Keyboard navigation works
- [ ] Focus states visible
- [ ] ARIA labels where needed
- [ ] Screen reader friendly

### Performance
- [ ] No layout shift
- [ ] Animations use `transform`/`opacity`
- [ ] No memory leaks
- [ ] Bundle size impact acceptable

### Design Fidelity
- [ ] Matches Aphrodite's spec
- [ ] Responsive breakpoints work
- [ ] Hover/focus states implemented
- [ ] No visual regressions

### Security
- [ ] No hardcoded secrets
- [ ] No XSS vulnerabilities
- [ ] Proper input sanitization

---

## 🚀 Deployment Triggers

| Event | Action |
|-------|--------|
| Push to `main` | Auto-deploy to staging |
| Tag `v*` | Deploy to production |
| Hotfix merge | Emergency deploy |

---

## 📝 Commit Message Convention

```
<type>: <subject>

<body>

<footer>
```

### Types
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `style:` Formatting (no code change)
- `refactor:` Code restructuring
- `test:` Tests
- `chore:` Maintenance

### Examples
```
feat: add card entrance animations

Implements staggered fade-in for agent cards
per Aphrodite's design spec #7

Closes: #123
```

---

## 🎯 Current Missions Using This Protocol

| Mission | Feature Branch | QA Branch | Status |
|---------|---------------|-----------|--------|
| Design Enhancements | `feature/zeus-design-implementation` | `qa/talos-design-review` | 🟡 In Progress |
| Fleet Health Check | `feature/argus-fleet-health` | `qa/talos-health-validation` | ⏳ Queued |
| Project Dashboard | `feature/helios-project-map` | `qa/talos-dashboard-qa` | ⏳ Queued |

---

*Protocol enforced by TALOS. Violations reported to Kronos.*
