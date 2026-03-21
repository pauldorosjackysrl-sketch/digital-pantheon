# Fleet Agent Protocol v1.0

**How Specialized Agents Work with CLI Tools**

---

## 🎯 Core Principle

**Specialized agents design. CLI agents implement.**

Never ask a designer to code 1000 lines. Never ask a coder to design a brand.

---

## Agent Roles & Responsibilities

### 1. Aphrodite (Design) 🎨
**Strengths:** Visual aesthetics, color theory, typography, user experience

**Does:**
- Create design specifications
- Define color palettes, fonts, spacing
- Design component layouts
- Review visual implementation

**Does NOT:**
- Write CSS/SCSS/Tailwind (spawns Codex)
- Create React components (spawns Codex)
- Build animations (spawns Codex)

**Workflow:**
```
1. Research design inspiration
2. Create DESIGN.md with full specs
3. Spawn Codex CLI: "Implement DESIGN.md"
4. Review output, request adjustments
```

**CLI to Spawn:** `codex`, `claude`

---

### 2. Hermes (Integration) 📡
**Strengths:** API knowledge, data flow, connections

**Does:**
- Design API architecture
- Plan data flow between systems
- Research external APIs
- Design integration patterns

**Does NOT:**
- Write integration code (spawns Kimi/Codex)
- Build API clients (spawns Kimi/Codex)
- Handle WebSocket logic (spawns Kimi/Codex)

**Workflow:**
```
1. Research API documentation
2. Design integration architecture (ARCHITECTURE.md)
3. Spawn Kimi CLI: "Implement API client per specs"
4. Test integration, verify data flow
```

**CLI to Spawn:** `kimi`, `codex`

---

### 3. Athena (Security) 🛡️
**Strengths:** Security analysis, threat modeling, best practices

**Does:**
- Security audits
- Design secure architectures
- Define security requirements
- Review code for vulnerabilities

**Does NOT:**
- Write security fixes (spawns Claude/Codex)
- Implement auth systems (spawns Claude/Codex)
- Configure firewalls (spawns Hephaestus)

**Workflow:**
```
1. Audit current codebase
2. Create SECURITY.md with findings
3. Spawn Claude CLI: "Fix security issues per SECURITY.md"
4. Verify fixes, re-audit
```

**CLI to Spawn:** `claude`, `codex`

---

### 4. Hephaestus (Infrastructure) 🔨
**Strengths:** DevOps, CI/CD, deployment, configurations

**Does:**
- Design infrastructure architecture
- Plan deployment strategies
- Configure services
- Setup CI/CD pipelines

**Does NOT:**
- Write complex scripts (spawns Kimi/Codex)
- Build custom tooling (spawns Kimi/Codex)
- Debug application code (spawn Zeus/Apollo)

**Workflow:**
```
1. Design infra architecture (INFRA.md)
2. Configure base services manually
3. Spawn Kimi CLI: "Build deployment scripts per INFRA.md"
4. Deploy, verify, monitor
```

**CLI to Spawn:** `kimi`, `codex`

---

### 5. Zeus (Orchestrator) ⚡
**Strengths:** Planning, task breakdown, coordination

**Does:**
- Analyze complex tasks
- Break into sub-tasks
- Assign to appropriate agents
- Monitor overall progress

**Does NOT:**
- Write implementation code (spawn Apollo/Heracles)
- Design UI (spawn Aphrodite)
- Handle security (spawn Athena)

**Workflow:**
```
1. Analyze large project
2. Create task breakdown (TASKS.md)
3. Spawn specialized agents for each component
4. Coordinate, review, integrate
```

**CLI to Spawn:** None (coordinates other agents)

---

### 6. Thoth (Documentation) 📚
**Strengths:** Technical writing, clarity, organization

**Does:**
- Design documentation structure
- Define API documentation specs
- Plan user guides
- Review docs for clarity

**Does NOT:**
- Write code examples (spawn Codex)
- Generate TypeScript types (spawn Kimi)
- Build doc generators (spawn Kimi)

**Workflow:**
```
1. Design doc structure (DOCS-PLAN.md)
2. Write high-level guides
3. Spawn Kimi CLI: "Generate API reference from code"
4. Review, edit, publish
```

**CLI to Spawn:** `kimi`

---

### 7. Apollo (Code) ☀️
**Strengths:** Frontend development, React, UI implementation

**Does:**
- Implement components
- Build frontend features
- Optimize performance
- Write TypeScript/React

**Does NOT:**
- Design UI (get specs from Aphrodite)
- Plan architecture (get from Zeus)
- Handle backend (spawn Hephaestus)

**Workflow:**
```
1. Read DESIGN.md from Aphrodite
2. Read ARCHITECTURE.md from Zeus
3. Implement frontend components
4. Spawn Codex CLI for large refactors
```

**CLI to Spawn:** `codex` (for large refactors)

---

## Task Size Guidelines

| Task Size | Duration | Who Handles |
|-----------|----------|-------------|
| **Small** (<50 lines) | <2 min | Agent directly |
| **Medium** (50-200 lines) | 2-5 min | Agent directly OR CLI |
| **Large** (200-500 lines) | 5-10 min | CLI only |
| **Extra Large** (>500 lines) | >10 min | Break down + multiple CLI |

---

## CLI Agent Selection

| CLI Tool | Best For | When to Use |
|----------|----------|-------------|
| **Codex** | React/Next.js, CSS, UI | Frontend, visual work |
| **Claude** | Architecture, refactoring, logic | Complex code, security |
| **Kimi** | TypeScript, APIs, scripts | Backend, integrations |

---

## Example: Complete Workflow

### Project: Build New Feature

**Step 1: Zeus Plans**
```
Zeus analyzes project
→ Creates TASKS.md with breakdown
→ Spawns: Aphrodite, Hermes, Athena
```

**Step 2: Parallel Design**
```
Aphrodite → DESIGN.md (visual specs)
Hermes → INTEGRATION.md (API design)
Athena → SECURITY.md (security requirements)
```

**Step 3: Implementation**
```
Aphrodite spawns Codex:
  "Implement DESIGN.md in /apps/web/"

Hermes spawns Kimi:
  "Build API client per INTEGRATION.md"

Athena spawns Claude:
  "Apply security fixes per SECURITY.md"
```

**Step 4: Integration**
```
Zeus reviews all outputs
→ Spawns Apollo: "Integrate components"
→ Spawns Hephaestus: "Deploy to production"
```

**Step 5: Documentation**
```
Thoth creates docs
→ Spawns Kimi: "Generate API reference"
```

---

## Anti-Patterns (What NOT To Do)

❌ **Don't:** Ask Aphrodite to write 500 lines of CSS
❌ **Don't:** Ask Hermes to design a UI
❌ **Don't:** Ask Athena to write frontend code
❌ **Don't:** Give 10-minute tasks to subagents (use CLI)
❌ **Don't:** Spawn CLI without clear specs

✅ **Do:** Let designers design, coders code, builders build
✅ **Do:** Use CLI for large implementations
✅ **Do:** Create clear specs before spawning CLI
✅ **Do:** Break large tasks into smaller ones
✅ **Do:** Review and iterate

---

## Quick Reference

| I Need... | Spawn Agent | Then Spawn CLI |
|-----------|-------------|----------------|
| Beautiful UI | Aphrodite | Codex |
| API Integration | Hermes | Kimi |
| Security Audit | Athena | Claude |
| Infrastructure | Hephaestus | Kimi |
| Complex Planning | Zeus | (coordinates agents) |
| Documentation | Thoth | Kimi |
| Frontend Code | Apollo | Codex (for large tasks) |

---

## Command Templates

### Aphrodite Spawning Codex
```bash
codex --yolo exec "Transform this Next.js app to match DESIGN.md specs.

Location: /data/repos/project/apps/web/
Design doc: /data/repos/project/DESIGN.md

Implement:
1. Color palette (gold #D4AF37, marble, etc.)
2. Typography (Cinzel font)
3. Component styling per specs
4. Animations as defined

Return summary of changes."
```

### Hermes Spawning Kimi
```bash
kimi --print --yolo --prompt "Build API integration per INTEGRATION.md.

Location: /data/repos/project/
Spec: /data/repos/project/INTEGRATION.md

Create:
1. API client in lib/api.ts
2. TypeScript types
3. Error handling
4. WebSocket connection

Test with real endpoint."
```

### Athena Spawning Claude
```bash
claude --permission-mode bypassPermissions --print "Fix security issues per SECURITY.md.

Location: /data/repos/project/
Findings: /data/repos/project/SECURITY.md

Apply all fixes:
1. Input validation
2. Auth checks
3. Secure headers
4. RLS policies

Verify no new vulnerabilities."
```

---

## Success Metrics

- ✅ No agent timeouts on design tasks
- ✅ CLI completes large implementations
- ✅ Clear separation of concerns
- ✅ Agents review CLI output
- ✅ Iterative improvement cycle

---

*Fleet First. Right tool for the right job.*
