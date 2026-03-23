# Pantheon Task System - Implementation Plan

## Issues Identified

### 1. Wrong Agent Assignment
- **Sent:** Hermes (Research) for navigation UI
- **Should be:** Aphrodite (Design/UX)

### 2. Tasks Missing Project Context
**Problem:** Agents don't know which project to work on
**Solution:** Add project field to tasks

### 3. Zeus Not Auto-Starting Tasks
**Problem:** Subtasks created but agents not actually working
**Solution:** Fix spawn mechanism + add project awareness

### 4. Unused Kanban Columns
**Current columns:** Offerings, Blessed, Forging, Trials, Judgment, Ascended
**Issue:** Not aligned with actual workflow
**Solution:** Simplify to: Backlog → In Progress → Review → Done

### 5. Vercel Not Showing Tasks
**Problem:** .env.local has wrong Supabase credentials
**Solution:** Update Vercel environment variables

---

## Implementation Tasks

### Phase 1: Fix Task Schema (Hephaestus)
**Agent:** Hephaestus (Infrastructure/DevOps)

1. Add `project` column to tasks table
2. Add `project_id` foreign key
3. Create projects table if not exists
4. Migration SQL for existing tasks

### Phase 2: Fix Task Creation Flow (Zeus)
**Agent:** Zeus (Coding orchestrator)

1. Update CreateTaskModal to include project selector
2. Update API to accept project parameter
3. Auto-detect current project from URL/path

### Phase 3: Fix Agent Spawning (Daedalus)
**Agent:** Daedalus (Engineering/Architecture)

1. Pass project context when spawning agents
2. Include project path in agent prompt
3. Create project-aware agent wrapper

### Phase 4: Simplify Kanban (Aphrodite)
**Agent:** Aphrodite (Design/UX)

1. Reduce to 4 columns: Backlog, In Progress, Review, Done
2. Update UI components
3. Add drag-and-drop between columns

### Phase 5: Fix Vercel Deployment (Hephaestus)
**Agent:** Hephaestus (Infrastructure)

1. Update Vercel environment variables
2. Add correct Supabase URL and key
3. Redeploy and verify

### Phase 6: Fix Navigation (Aphrodite)
**Agent:** Aphrodite (Design/UX) — correcting my mistake

1. Properly style Pantheon nav item
2. Ensure mobile responsive
3. Add active state styling

---

## Success Criteria

- [ ] Creating a task requires selecting a project
- [ ] Zeus auto-spawns agents with project context
- [ ] Agents can see which project to work on
- [ ] Kanban uses simplified 4-column layout
- [ ] Vercel shows same tasks as local
- [ ] Navigation properly styled
