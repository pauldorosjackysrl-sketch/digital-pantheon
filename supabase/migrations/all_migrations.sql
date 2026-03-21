-- Core Tables for Pantheon Task Management System
-- Migration: 001_core_tables.sql

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- Table: agents
-- Description: Stores information about pantheon agents
-- ============================================
CREATE TABLE IF NOT EXISTS agents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    emoji TEXT NOT NULL DEFAULT '🤖',
    role TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'busy')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE agents IS 'Pantheon agents participating in task management';
COMMENT ON COLUMN agents.name IS 'Unique agent name (e.g., athena, zeus, hephaestus)';
COMMENT ON COLUMN agents.emoji IS 'Agent emoji identifier';
COMMENT ON COLUMN agents.role IS 'Agent role description';
COMMENT ON COLUMN agents.status IS 'Agent availability status';

-- ============================================
-- Table: tasks
-- Description: Core task management table
-- ============================================
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title TEXT NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
    assignee TEXT REFERENCES agents(name) ON DELETE SET NULL,
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE tasks IS 'Main task management table for pantheon operations';
COMMENT ON COLUMN tasks.title IS 'Task title/summary';
COMMENT ON COLUMN tasks.description IS 'Detailed task description';
COMMENT ON COLUMN tasks.status IS 'Current task status';
COMMENT ON COLUMN tasks.assignee IS 'Assigned agent name (foreign key to agents)';
COMMENT ON COLUMN tasks.priority IS 'Task priority level';

-- Index for common queries
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee ON tasks(assignee);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);

-- ============================================
-- Table: task_activities
-- Description: Activity log for task updates
-- ============================================
CREATE TABLE IF NOT EXISTS task_activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
    agent_name TEXT NOT NULL REFERENCES agents(name) ON DELETE CASCADE,
    activity_type TEXT NOT NULL CHECK (activity_type IN ('created', 'updated', 'assigned', 'completed', 'commented', 'status_changed')),
    message TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE task_activities IS 'Activity log for task lifecycle events';
COMMENT ON COLUMN task_activities.task_id IS 'Reference to the related task';
COMMENT ON COLUMN task_activities.agent_name IS 'Agent who performed the activity';
COMMENT ON COLUMN task_activities.activity_type IS 'Type of activity performed';
COMMENT ON COLUMN task_activities.message IS 'Human-readable activity description';

-- Index for fetching task history
CREATE INDEX IF NOT EXISTS idx_task_activities_task_id ON task_activities(task_id);
CREATE INDEX IF NOT EXISTS idx_task_activities_created_at ON task_activities(created_at);

-- ============================================
-- Trigger: Auto-update updated_at on tasks
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_tasks_updated_at
    BEFORE UPDATE ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();
-- Row Level Security Policies for Pantheon Task Management
-- Migration: 002_rls_policies.sql

-- ============================================
-- Enable RLS on all tables
-- ============================================
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_activities ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Policies for agents table
-- ============================================

-- Allow read access to all authenticated users
CREATE POLICY "Allow read access to agents"
    ON agents
    FOR SELECT
    TO authenticated
    USING (true);

-- Allow service role full access
CREATE POLICY "Allow service role full access to agents"
    ON agents
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- Policies for tasks table
-- ============================================

-- Allow read access to all authenticated users
CREATE POLICY "Allow read access to tasks"
    ON tasks
    FOR SELECT
    TO authenticated
    USING (true);

-- Allow insert for authenticated users
CREATE POLICY "Allow insert tasks"
    ON tasks
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

-- Allow update for authenticated users
CREATE POLICY "Allow update tasks"
    ON tasks
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Allow delete for authenticated users
CREATE POLICY "Allow delete tasks"
    ON tasks
    FOR DELETE
    TO authenticated
    USING (true);

-- Allow service role full access
CREATE POLICY "Allow service role full access to tasks"
    ON tasks
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- Policies for task_activities table
-- ============================================

-- Allow read access to all authenticated users
CREATE POLICY "Allow read access to task_activities"
    ON task_activities
    FOR SELECT
    TO authenticated
    USING (true);

-- Allow insert for authenticated users
CREATE POLICY "Allow insert task_activities"
    ON task_activities
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

-- Allow update for authenticated users (in case of corrections)
CREATE POLICY "Allow update task_activities"
    ON task_activities
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Allow service role full access
CREATE POLICY "Allow service role full access to task_activities"
    ON task_activities
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- Anonymous access (for public reads if needed)
-- ============================================

-- Uncomment if you want public read access without auth:
-- CREATE POLICY "Allow anonymous read agents" ON agents FOR SELECT TO anon USING (true);
-- CREATE POLICY "Allow anonymous read tasks" ON tasks FOR SELECT TO anon USING (true);
-- CREATE POLICY "Allow anonymous read activities" ON task_activities FOR SELECT TO anon USING (true);
-- Comprehensive Task Management System Migration
-- Migration: 003_task_system_enhanced.sql
-- Replaces and extends 001_core_tables.sql with full project support

-- ============================================
-- Extensions
-- ============================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- Table: agents (Enhanced)
-- ============================================
DROP TABLE IF EXISTS task_activities CASCADE;
DROP TABLE IF EXISTS tasks CASCADE;
DROP TABLE IF EXISTS agents CASCADE;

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

COMMENT ON TABLE agents IS 'Pantheon agents participating in task management';
COMMENT ON COLUMN agents.name IS 'Unique agent name (e.g., zeus, hephaestus)';
COMMENT ON COLUMN agents.emoji IS 'Agent emoji identifier';
COMMENT ON COLUMN agents.role IS 'Agent role description';
COMMENT ON COLUMN agents.capabilities IS 'Array of agent capabilities';
COMMENT ON COLUMN agents.status IS 'Agent availability status';
COMMENT ON COLUMN agents.current_task_id IS 'Currently assigned task';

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

COMMENT ON TABLE projects IS 'Projects for organizing tasks';
COMMENT ON COLUMN projects.name IS 'Project name';
COMMENT ON COLUMN projects.description IS 'Project description';
COMMENT ON COLUMN projects.status IS 'Project status (active/archived)';
COMMENT ON COLUMN projects.metadata IS 'JSON metadata: tech_stack, priority, deadline';

-- Create index for project queries
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);

-- ============================================
-- Table: tasks (Enhanced with project support)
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

COMMENT ON TABLE tasks IS 'Main task management table with project support';
COMMENT ON COLUMN tasks.project_id IS 'Optional project reference';
COMMENT ON COLUMN tasks.status IS 'Task status: backlog, todo, in_progress, review, done';
COMMENT ON COLUMN tasks.assignee IS 'Assigned agent name or NULL for user';
COMMENT ON COLUMN tasks.priority IS 'Task priority level';
COMMENT ON COLUMN tasks.created_by IS 'Creator: user or agent name';
COMMENT ON COLUMN tasks.due_date IS 'Optional due date';
COMMENT ON COLUMN tasks.estimated_hours IS 'Estimated hours to complete';
COMMENT ON COLUMN tasks.parent_task_id IS 'Parent task for subtasks';
COMMENT ON COLUMN tasks.metadata IS 'JSON metadata: tags, attachments';

-- Indexes for task queries
CREATE INDEX IF NOT EXISTS idx_tasks_project_id ON tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee ON tasks(assignee);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_parent_task_id ON tasks(parent_task_id);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);

-- ============================================
-- Table: task_activities (Enhanced)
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

COMMENT ON TABLE task_activities IS 'Activity log for task lifecycle events';
COMMENT ON COLUMN task_activities.task_id IS 'Reference to the related task';
COMMENT ON COLUMN task_activities.agent_id IS 'Agent who performed the activity (NULL for user)';
COMMENT ON COLUMN task_activities.action IS 'Type of activity performed';
COMMENT ON COLUMN task_activities.message IS 'Human-readable activity description';
COMMENT ON COLUMN task_activities.metadata IS 'Additional activity metadata';

-- Index for fetching task history
CREATE INDEX IF NOT EXISTS idx_task_activities_task_id ON task_activities(task_id);
CREATE INDEX IF NOT EXISTS idx_task_activities_timestamp ON task_activities(timestamp);

-- ============================================
-- Triggers: Auto-update updated_at
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_agents_updated_at
    BEFORE UPDATE ON agents
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at
    BEFORE UPDATE ON projects
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at
    BEFORE UPDATE ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Trigger: Update agent current_task_id on assignment
-- ============================================
CREATE OR REPLACE FUNCTION update_agent_current_task()
RETURNS TRIGGER AS $$
BEGIN
    -- Clear current_task_id from previous agent if reassigned
    IF OLD.assignee IS NOT NULL AND OLD.assignee != NEW.assignee THEN
        UPDATE agents SET current_task_id = NULL 
        WHERE name = OLD.assignee AND current_task_id = OLD.id;
    END IF;
    
    -- Set current_task_id for new assignee if task is in_progress
    IF NEW.assignee IS NOT NULL AND NEW.status = 'in_progress' THEN
        UPDATE agents SET current_task_id = NEW.id, status = 'busy' 
        WHERE name = NEW.assignee;
    END IF;
    
    -- Clear current_task_id if task is done
    IF NEW.status = 'done' AND OLD.status != 'done' THEN
        UPDATE agents SET current_task_id = NULL, status = 'active' 
        WHERE name = NEW.assignee AND current_task_id = NEW.id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_agent_on_task_change
    AFTER UPDATE ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_agent_current_task();

-- ============================================
-- Trigger: Log task activities automatically
-- ============================================
CREATE OR REPLACE FUNCTION log_task_activity()
RETURNS TRIGGER AS $$
DECLARE
    action_type TEXT;
    agent_name TEXT;
    message_text TEXT;
BEGIN
    -- Determine action type
    IF TG_OP = 'INSERT' THEN
        action_type := 'created';
        agent_name := NEW.created_by;
        message_text := format('Task "%s" was created', NEW.title);
    ELSIF TG_OP = 'UPDATE' THEN
        IF OLD.status != NEW.status THEN
            action_type := 'status_changed';
            agent_name := COALESCE(NEW.assignee, 'user');
            message_text := format('Status changed from %s to %s', OLD.status, NEW.status);
        ELSIF OLD.assignee IS DISTINCT FROM NEW.assignee THEN
            action_type := 'assigned';
            agent_name := COALESCE(NEW.assignee, 'user');
            IF NEW.assignee IS NULL THEN
                message_text := 'Task was unassigned';
            ELSE
                message_text := format('Task assigned to %s', NEW.assignee);
            END IF;
        ELSE
            action_type := 'updated';
            agent_name := COALESCE(NEW.assignee, 'user');
            message_text := 'Task was updated';
        END IF;
    END IF;
    
    -- Insert activity
    INSERT INTO task_activities (task_id, agent_id, action, message)
    VALUES (NEW.id, agent_name, action_type, message_text);
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER log_task_creation
    AFTER INSERT ON tasks
    FOR EACH ROW
    EXECUTE FUNCTION log_task_activity();

CREATE TRIGGER log_task_updates
    AFTER UPDATE ON tasks
    FOR EACH ROW
    WHEN (OLD.* IS DISTINCT FROM NEW.*)
    EXECUTE FUNCTION log_task_activity();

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
     '{"tech_stack": ["React Native", "Next.js", "Supabase"], "priority": "high", "deadline": "2025-04-01"}'::jsonb)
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
UNION ALL
SELECT 
    project.id,
    'Design Mobile UI Components',
    'Create responsive mobile layouts with swipe gestures and bottom sheets',
    'in_progress',
    'aphrodite',
    'high',
    'user',
    12,
    '{"tags": ["ui", "design"]}'::jsonb
FROM project
UNION ALL
SELECT 
    project.id,
    'Write API Documentation',
    'Document all new task management endpoints and hooks',
    'backlog',
    'thoth',
    'medium',
    'user',
    4,
    '{"tags": ["docs"]}'::jsonb
FROM project
ON CONFLICT DO NOTHING;
-- Row Level Security Policies for Enhanced Task Management System
-- Migration: 004_task_system_rls.sql

-- ============================================
-- Enable RLS on all tables
-- ============================================
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_activities ENABLE ROW LEVEL SECURITY;

-- ============================================
-- Policies for agents table
-- ============================================

-- Allow read access to all authenticated users
DROP POLICY IF EXISTS "Allow read access to agents" ON agents;
CREATE POLICY "Allow read access to agents"
    ON agents
    FOR SELECT
    TO authenticated
    USING (true);

-- Allow service role full access
DROP POLICY IF EXISTS "Allow service role full access to agents" ON agents;
CREATE POLICY "Allow service role full access to agents"
    ON agents
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- Allow authenticated users to update agent status
DROP POLICY IF EXISTS "Allow authenticated update agents" ON agents;
CREATE POLICY "Allow authenticated update agents"
    ON agents
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- ============================================
-- Policies for projects table
-- ============================================

-- Allow read access to all authenticated users
DROP POLICY IF EXISTS "Allow read access to projects" ON projects;
CREATE POLICY "Allow read access to projects"
    ON projects
    FOR SELECT
    TO authenticated
    USING (true);

-- Allow insert for authenticated users
DROP POLICY IF EXISTS "Allow insert projects" ON projects;
CREATE POLICY "Allow insert projects"
    ON projects
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

-- Allow update for authenticated users
DROP POLICY IF EXISTS "Allow update projects" ON projects;
CREATE POLICY "Allow update projects"
    ON projects
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Allow delete for authenticated users
DROP POLICY IF EXISTS "Allow delete projects" ON projects;
CREATE POLICY "Allow delete projects"
    ON projects
    FOR DELETE
    TO authenticated
    USING (true);

-- Allow service role full access
DROP POLICY IF EXISTS "Allow service role full access to projects" ON projects;
CREATE POLICY "Allow service role full access to projects"
    ON projects
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- Policies for tasks table
-- ============================================

-- Allow read access to all authenticated users
DROP POLICY IF EXISTS "Allow read access to tasks" ON tasks;
CREATE POLICY "Allow read access to tasks"
    ON tasks
    FOR SELECT
    TO authenticated
    USING (true);

-- Allow insert for authenticated users
DROP POLICY IF EXISTS "Allow insert tasks" ON tasks;
CREATE POLICY "Allow insert tasks"
    ON tasks
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

-- Allow update for authenticated users
DROP POLICY IF EXISTS "Allow update tasks" ON tasks;
CREATE POLICY "Allow update tasks"
    ON tasks
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Allow delete for authenticated users
DROP POLICY IF EXISTS "Allow delete tasks" ON tasks;
CREATE POLICY "Allow delete tasks"
    ON tasks
    FOR DELETE
    TO authenticated
    USING (true);

-- Allow service role full access
DROP POLICY IF EXISTS "Allow service role full access to tasks" ON tasks;
CREATE POLICY "Allow service role full access to tasks"
    ON tasks
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- Policies for task_activities table
-- ============================================

-- Allow read access to all authenticated users
DROP POLICY IF EXISTS "Allow read access to task_activities" ON task_activities;
CREATE POLICY "Allow read access to task_activities"
    ON task_activities
    FOR SELECT
    TO authenticated
    USING (true);

-- Allow insert for authenticated users
DROP POLICY IF EXISTS "Allow insert task_activities" ON task_activities;
CREATE POLICY "Allow insert task_activities"
    ON task_activities
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

-- Allow update for authenticated users (for corrections)
DROP POLICY IF EXISTS "Allow update task_activities" ON task_activities;
CREATE POLICY "Allow update task_activities"
    ON task_activities
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Allow service role full access
DROP POLICY IF EXISTS "Allow service role full access to task_activities" ON task_activities;
CREATE POLICY "Allow service role full access to task_activities"
    ON task_activities
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- Anonymous access (for public reads if needed)
-- ============================================
-- Uncomment if you want public read access without auth:
-- DROP POLICY IF EXISTS "Allow anonymous read agents" ON agents;
-- CREATE POLICY "Allow anonymous read agents" ON agents FOR SELECT TO anon USING (true);
-- DROP POLICY IF EXISTS "Allow anonymous read projects" ON projects;
-- CREATE POLICY "Allow anonymous read projects" ON projects FOR SELECT TO anon USING (true);
-- DROP POLICY IF EXISTS "Allow anonymous read tasks" ON tasks;
-- CREATE POLICY "Allow anonymous read tasks" ON tasks FOR SELECT TO anon USING (true);
-- DROP POLICY IF EXISTS "Allow anonymous read activities" ON task_activities;
-- CREATE POLICY "Allow anonymous read activities" ON task_activities FOR SELECT TO anon USING (true);
