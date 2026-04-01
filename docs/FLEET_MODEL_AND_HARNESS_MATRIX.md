# Pantheon Fleet Model & Harness Matrix

**Status:** Active reference  
**Date:** 2026-03-27  
**Owner:** Kronos  
**Purpose:** Single source of truth for who to run, what role each agent serves, which model each should prefer, and which coding harness to use when direct model routing is not enough.

---

## Core doctrine

Pantheon must distinguish between **three separate things**:

1. **Role** — what the agent is for
2. **Direct model routing** — which OpenClaw model the agent should use by default
3. **Harness preference** — which coding/runtime harness to use when a task is better handled by a CLI coding tool rather than pure direct model execution

This distinction matters because we do **not** have direct Anthropic model access in the normal provider sense.

### Current reality
- **Direct model access:**
  - `openai-codex/gpt-5.4`
  - `kimi-coding/k2p5`
- **Claude access:**
  - via **Claude Code CLI only**
  - and that can run against the **Kimi Coding API** backend

So “Claude” in Pantheon should be understood as a **harness/tooling style**, not a normal direct provider model.

---

## Global routing doctrine

### Default direct model
- **Primary:** `openai-codex/gpt-5.4`
- **Fallback:** `kimi-coding/k2p5`

### Kimi-first exceptions
Certain coding-heavy/harness-style agents intentionally run Kimi first.

### Harness doctrine
- **Loki** = Codex CLI execution style
- **Ra / Ptah / Thor** = Kimi CLI execution style
- **Odin** = Claude Code CLI style, practically backed by Kimi Coding API

---

## Fleet matrix

| Agent | Role | Best For | Direct Model | Fallback | Preferred Harness | Notes |
|------|------|----------|--------------|----------|-------------------|-------|
| **Kronos (main)** | Fleet commander | Orchestration, strategy, routing, cross-agent coordination | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | None by default | Main brain. Delegates more than it implements. |
| **Zeus** | Coding orchestrator | Complex builds, feature implementation, multi-file changes | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | **Loki** for direct coding runs | Default implementation lead. |
| **Athena** | Security & strategy | Auth, security review, access design, threat analysis | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | **Odin** for careful review-style coding | No direct Claude model; use Odin when judgment-heavy CLI work helps. |
| **Hephaestus** | Infrastructure & DevOps | CI/CD, deployment, automation, environments | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | **Loki** or **Ra** depending task size | Codex-first for infra; Kimi acceptable for larger mechanical passes. |
| **Hermes** | Research & intelligence | External docs, APIs, references, research synthesis | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | None usually | Tool-driven research agent. |
| **Thoth** | Documentation & synthesis | Docs, reports, summaries, reference writing | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | **Odin** when long-form rewrite quality matters | Direct model is Codex; harness can improve careful editorial work. |
| **Aphrodite** | UI/UX & design | Design critique, visual direction, frontend polish | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | **Odin** for careful design/code passes | Use for UI tasks, not Hermes. |
| **TALOS** | Quality gate & certification | QA, standards, review, certification | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | **Odin** for stricter review-style passes | Final gatekeeper, evidence-driven. |
| **Argus** | Monitoring & observability | Logs, alerts, monitoring, visibility | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | None or **Loki** if code changes needed | Good for telemetry and dashboard work. |
| **Daedalus** | Architecture & systems | Architecture, abstractions, technical design | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | **Odin** for careful architecture-oriented coding | Best for structure and system thinking. |
| **Prometheus** | Planning & prediction | Roadmaps, implementation sequencing, forecasting | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | None | Plan-first specialist. |
| **Heimdall** | Gateway & access | API boundaries, auth gateways, access control | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | **Loki** when implementing gateway code | Focus on controlled boundaries. |
| **Helios** | Visibility & analytics | Metrics, dashboards, status views, reporting | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | None or **Loki** | Best for realtime/dashboard work. |
| **Heracles** | Heavy lifting | Migrations, batch work, large mechanical jobs | `kimi-coding/k2p5` | `openai-codex/gpt-5.4` | **Ra** or **Thor** | One of the few deliberate Kimi-first agents. |
| **Minerva** | Strategic analysis | Higher-level analysis, planning support, intelligence | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | **Odin** optionally | Good for strategic interpretation. |
| **Vulcan** | Refactoring & modernization | Refactors, rebuilds, modernization, build cleanup | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | **Ra** for large refactors, **Loki** for faster smaller ones | Flexible between Codex and Kimi. |
| **Fortuna** | Risk & experimentation | A/B ideas, risk framing, probabilistic thinking | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | None | Use for risk-aware planning. |
| **Plutus** | Cost optimization | Cost control, resource usage, token efficiency | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | None | Cost and resource discipline. |
| **Aura** | Environment & context | Diagnosis, context awareness, workspace health | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | None | Good for diagnosing drift and environment issues. |
| **Dante** | Navigation & debugging | Debugging, issue tracing, workflow flow | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | **Loki** for fast debug implementation | Default bug-hunt lead. |
| **Loki** | Codex CLI harness | Quick coding, prototyping, implementation speed | `openai-codex/gpt-5.4` | `kimi-coding/k2p5` | **Codex CLI** | Best fast coding harness. |
| **Odin** | Claude Code CLI harness | Careful review, architecture, critique, high-judgment coding | `kimi-coding/k2p5` | `openai-codex/gpt-5.4` | **Claude Code CLI** | Important: this is effectively Claude Code style over Kimi backend, not direct Anthropic model access. |
| **Ra** | Kimi CLI harness | Large coding tasks, broad refactors, long transforms | `kimi-coding/k2p5` | `openai-codex/gpt-5.4` | **Kimi CLI** | Best for long heavy coding passes. |
| **Ptah** | Kimi engineering specialist | Engineering-heavy Kimi tasks, lower-level coding | `kimi-coding/k2p5` | `openai-codex/gpt-5.4` | **Kimi CLI** | Specialized Kimi engineering worker. |
| **Thor** | Kimi heavy-task specialist | Bulk processing, heavy coding jobs, long mechanical tasks | `kimi-coding/k2p5` | `openai-codex/gpt-5.4` | **Kimi CLI** | Use for large, forceful workloads. |

---

## Clean “who to run” guide

### If you need orchestration or task routing
- **Run:** `Kronos`

### If you need implementation / feature work
- **Run:** `Zeus`
- **Harness fallback:** `Loki`

### If you need UI/UX / design
- **Run:** `Aphrodite`
- **Harness fallback:** `Odin`

### If you need security / auth
- **Run:** `Athena`
- **Harness fallback:** `Odin`

### If you need infrastructure / deployment
- **Run:** `Hephaestus`
- **Harness fallback:** `Loki` or `Ra`

### If you need documentation / reports
- **Run:** `Thoth`
- **Harness fallback:** `Odin`

### If you need external research
- **Run:** `Hermes`

### If you need architecture
- **Run:** `Daedalus`
- **Harness fallback:** `Odin`

### If you need QA / certification
- **Run:** `TALOS`
- **Harness fallback:** `Odin`

### If you need debugging
- **Run:** `Dante`
- **Harness fallback:** `Loki`

### If you need large mechanical coding / refactor work
- **Run:** `Heracles`, `Ra`, `Ptah`, or `Thor`

---

## Direct model policy

### Codex-first class
These should remain Codex-first unless a very specific reason says otherwise:
- Kronos
- Zeus
- Athena
- Hephaestus
- Hermes
- Thoth
- Aphrodite
- TALOS
- Argus
- Daedalus
- Prometheus
- Heimdall
- Helios
- Minerva
- Vulcan
- Fortuna
- Plutus
- Aura
- Dante
- Loki

### Kimi-first class
These should remain Kimi-first:
- Heracles
- Odin
- Ra
- Ptah
- Thor

---

## Harness policy

### Codex CLI (`Loki`)
Use when you want:
- speed
- fast implementation
- quick prototyping
- shorter coding loops

### Claude Code CLI style (`Odin`)
Use when you want:
- careful review
- architecture-minded implementation
- code critique
- a more deliberate coding pass

**Important:** In our environment this is not direct Claude model access. It is a Claude Code CLI style harness, practically routed through Kimi Coding backend constraints.

### Kimi CLI (`Ra`, `Ptah`, `Thor`)
Use when you want:
- large refactors
- broad code transformation
- long-running coding passes
- heavy structured work

---

## Operating rules

1. **Default to Kronos for intake and orchestration**
2. **Default to Zeus for implementation leadership**
3. **Never send a UI/design task to Hermes when Aphrodite is the correct fit**
4. **Every implementation task must include explicit project path/context**
5. **Use direct model routing first; use harnesses when the task benefits from coding-tool execution style**
6. **Do not pretend we have direct Claude provider access when we do not**
7. **Kimi is deliberate, not ambient default, except for Kimi-first specialists**

---

## Pantheon-specific recommendations

### For Pantheon dashboard/app work
Default team:
- **Kronos** — orchestration
- **Zeus** — implementation lead
- **Aphrodite** — UI/UX quality
- **TALOS** — final review

### For factory / project-generation work
Default team:
- **Kronos** — orchestration
- **Prometheus** — planning
- **Daedalus** — architecture
- **Zeus** — execution lead
- **Hephaestus** — environment/deploy

### For realtime fleet visibility work
Default team:
- **Kronos** — orchestration
- **Helios** — dashboard visibility
- **Argus** — monitoring/alerts
- **Hephaestus** — infrastructure wiring

---

## Maintenance note

This file must be updated whenever any of the following changes:
- direct model routing defaults
- Kimi/Codex access constraints
- harness availability
- agent role doctrine
- new agent additions

If config changes, this doc must be kept in sync.

---

⏳ **Kronos commands. The fleet obeys. Pantheon remembers.**
