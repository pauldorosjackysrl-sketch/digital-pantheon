-- Pantheon Task Management System - Run this in Supabase SQL Editor
-- URL: https://supabase.com/dashboard/project/rwbdfnwtkabiywqpjvse/sql/new

-- ============================================
-- Extensions
-- ============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- Table: agents
-- ============================================
CREATE TABLE IF NOT EXISTS agents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    emoji TEXT NOT NULL DEFAULT '🤖',
    role TEXT NOT NULL,
    capabilities TEXT[] DEFAULT '{}',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'busy', 'offline')),
    current_task_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- Table: projects
-- ============================================
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- Table: tasks
-- ============================================
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'backlog' CHECK (status IN ('backlog', 'todo', 'in_progress', 'review', 'done')),
    assignee TEXT REFERENCES agents(name) ON DELETE SET NULL,
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    created_by TEXT NOT NULL DEFAULT 'user',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    due_date TIMESTAMPTZ,
    estimated_hours INTEGER,
    parent_task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    metadata JSONB DEFAULT '{}'::jsonb
);

-- ============================================
-- Table: task_activities
-- ============================================
CREATE TABLE IF NOT EXISTS task_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    agent_id TEXT REFERENCES agents(name) ON DELETE CASCADE,
    action TEXT NOT NULL CHECK (action IN ('created', 'updated', 'commented', 'status_changed', 'assigned', 'completed')),
    message TEXT NOT NULL,
    metadata JSONB DEFAULT '{}'::jsonb,
    timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- Seed Data: Pantheon Agents
-- ============================================
INSERT INTO agents (name, emoji, role, capabilities, status) VALUES
    ('zeus', '⚡', 'Orchestrator', ARRAY['orchestration', 'delegation', 'fleet_management'], 'active'),
    ('hermes', '📡', 'Research', ARRAY['research', 'api_integration', 'data_gathering'], 'active'),
    ('athena', '🛡️', 'Security', ARRAY['security_audit', 'threat_analysis', 'compliance'], 'active'),
    ('hephaestus', '🔨', 'Infrastructure', ARRAY['devops', 'backend', 'infrastructure'], 'active'),
    ('aphrodite', '🎨', 'Design', ARRAY['ui_design', 'ux_research', 'visual_design'], 'active'),
    ('thoth', '📚', 'Documentation', ARRAY['documentation', 'technical_writing', 'knowledge_base'], 'offline'),
    ('apollo', '☀️', 'Code', ARRAY['frontend', 'backend', 'fullstack', 'code_review'], 'busy'),
    ('user', '👑', 'Owner', ARRAY['all'], 'active')
ON CONFLICT (name) DO UPDATE SET
    emoji = EXCLUDED.emoji,
    role = EXCLUDED.role,
    capabilities = EXCLUDED.capabilities,
    status = EXCLUDED.status;

-- ============================================
-- Seed Data: Sample Project
-- ============================================
INSERT INTO projects (name, description, status, metadata) VALUES
    ('Pantheon Mobile App', 'Mobile application for the Pantheon fleet management system', 'active', 
     '{"tech_stack": ["React Native", "Next.js", "Supabase"], "priority": "high"}'::jsonb)
ON CONFLICT DO NOTHING;

-- ============================================
-- Seed Data: Sample Tasks
-- ============================================
WITH project AS (SELECT id FROM projects WHERE name = 'Pantheon Mobile App' LIMIT 1)
INSERT INTO tasks (project_id, title, description, status, assignee, priority, created_by, estimated_hours, metadata)
SELECT 
    project.id,
    'Implement Task Management System',
    'Create comprehensive task management with projects, subtasks, and activities',
    'in_progress',
    'hephaestus',
    'critical',
    'user',
    8,
    '{"tags": ["backend", "supabase"]}'::jsonb
FROM project
ON CONFLICT DO NOTHING;

-- ============================================
-- Enable RLS (Row Level Security)
-- ============================================
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_activities ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS Policies (Allow all for now - development)
-- ============================================
CREATE POLICY "Allow all" ON agents FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON projects FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON tasks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON task_activities FOR ALL USING (true) WITH CHECK (true);
