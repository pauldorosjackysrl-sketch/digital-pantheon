-- Factory Workflow Database Schema
-- Migration: 006_factory_tables.sql
-- Description: Project management and task orchestration tables for Factory workflow

-- ============================================
-- Extensions
-- ============================================
-- Using gen_random_uuid() for UUID generation (native in PostgreSQL 13+)
-- No extension needed

-- ============================================
-- Pre-requisites: Ensure agents.name is unique
-- ============================================
-- Add unique constraint to agents.name if not exists (required for factory table FKs)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'agents_name_unique' 
        AND conrelid = 'agents'::regclass
    ) THEN
        ALTER TABLE agents ADD CONSTRAINT agents_name_unique UNIQUE (name);
    END IF;
END
$$;

-- ============================================
-- Table: projects (Factory-enhanced)
-- Description: Project definitions with full configuration
-- ============================================
CREATE TABLE IF NOT EXISTS factory_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    type TEXT NOT NULL DEFAULT 'webapp' CHECK (type IN ('webapp', 'mobile', 'api', 'library', 'cli', 'microservice', 'other')),
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'planning', 'active', 'paused', 'completed', 'archived')),
    location TEXT NOT NULL DEFAULT 'local',
    stack JSONB NOT NULL DEFAULT '{}'::jsonb,
    config JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_by TEXT NOT NULL DEFAULT 'system',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ
);

COMMENT ON TABLE factory_projects IS 'Factory workflow projects with full configuration';
COMMENT ON COLUMN factory_projects.name IS 'Human-readable project name';
COMMENT ON COLUMN factory_projects.slug IS 'URL-friendly unique identifier';
COMMENT ON COLUMN factory_projects.type IS 'Project type: webapp, mobile, api, library, cli, microservice, other';
COMMENT ON COLUMN factory_projects.status IS 'Project lifecycle status';
COMMENT ON COLUMN factory_projects.location IS 'Project location (local path, git URL, etc.)';
COMMENT ON COLUMN factory_projects.stack IS 'Tech stack configuration (JSONB): framework, language, database, etc.';
COMMENT ON COLUMN factory_projects.config IS 'Project-specific configuration (JSONB)';
COMMENT ON COLUMN factory_projects.created_by IS 'Creator agent or user identifier';

-- Indexes for projects
CREATE INDEX IF NOT EXISTS idx_factory_projects_slug ON factory_projects(slug);
CREATE INDEX IF NOT EXISTS idx_factory_projects_status ON factory_projects(status);
CREATE INDEX IF NOT EXISTS idx_factory_projects_type ON factory_projects(type);
CREATE INDEX IF NOT EXISTS idx_factory_projects_created_by ON factory_projects(created_by);
CREATE INDEX IF NOT EXISTS idx_factory_projects_stack ON factory_projects USING GIN (stack);

-- ============================================
-- Table: templates
-- Description: Project templates for quick scaffolding
-- ============================================
CREATE TABLE IF NOT EXISTS factory_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL DEFAULT 'webapp' CHECK (category IN ('webapp', 'mobile', 'api', 'library', 'cli', 'microservice', 'fullstack', 'other')),
    description TEXT,
    stack JSONB NOT NULL DEFAULT '{}'::jsonb,
    structure JSONB NOT NULL DEFAULT '{}'::jsonb,
    dependencies JSONB NOT NULL DEFAULT '{}'::jsonb,
    agent_allocation_rules JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE factory_templates IS 'Project templates for Factory workflow scaffolding';
COMMENT ON COLUMN factory_templates.name IS 'Template display name';
COMMENT ON COLUMN factory_templates.slug IS 'Unique template identifier';
COMMENT ON COLUMN factory_templates.category IS 'Template category/type';
COMMENT ON COLUMN factory_templates.stack IS 'Tech stack requirements (JSONB)';
COMMENT ON COLUMN factory_templates.structure IS 'Project file structure template (JSONB)';
COMMENT ON COLUMN factory_templates.dependencies IS 'Required dependencies (JSONB)';
COMMENT ON COLUMN factory_templates.agent_allocation_rules IS 'Rules for agent assignment (JSONB)';
COMMENT ON COLUMN factory_templates.is_active IS 'Whether template is available for use';

-- Indexes for templates
CREATE INDEX IF NOT EXISTS idx_factory_templates_slug ON factory_templates(slug);
CREATE INDEX IF NOT EXISTS idx_factory_templates_category ON factory_templates(category);
CREATE INDEX IF NOT EXISTS idx_factory_templates_is_active ON factory_templates(is_active);
CREATE INDEX IF NOT EXISTS idx_factory_templates_stack ON factory_templates USING GIN (stack);

-- ============================================
-- Table: tasks (Factory-enhanced)
-- Description: Detailed task management with orchestration support
-- ============================================
CREATE TABLE IF NOT EXISTS factory_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES factory_projects(id) ON DELETE CASCADE,
    parent_task_id UUID REFERENCES factory_tasks(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    type TEXT NOT NULL DEFAULT 'implementation' CHECK (type IN ('analysis', 'design', 'implementation', 'testing', 'documentation', 'review', 'deployment', 'research', 'refactor')),
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'ready', 'in_progress', 'blocked', 'review', 'completed', 'failed', 'cancelled')),
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    assigned_agent TEXT REFERENCES agents(name) ON DELETE SET NULL,
    estimated_duration INTEGER, -- in minutes
    dependencies UUID[] DEFAULT '{}',
    file_paths TEXT[] DEFAULT '{}',
    acceptance_criteria JSONB NOT NULL DEFAULT '{}'::jsonb,
    risks JSONB NOT NULL DEFAULT '{}'::jsonb,
    verification_checklist JSONB NOT NULL DEFAULT '{}'::jsonb,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    due_date TIMESTAMPTZ
);

COMMENT ON TABLE factory_tasks IS 'Factory workflow tasks with full orchestration support';
COMMENT ON COLUMN factory_tasks.project_id IS 'Reference to parent project';
COMMENT ON COLUMN factory_tasks.parent_task_id IS 'Parent task for subtask hierarchy';
COMMENT ON COLUMN factory_tasks.type IS 'Task type category';
COMMENT ON COLUMN factory_tasks.status IS 'Current task status in workflow';
COMMENT ON COLUMN factory_tasks.priority IS 'Task priority level';
COMMENT ON COLUMN factory_tasks.assigned_agent IS 'Assigned pantheon agent';
COMMENT ON COLUMN factory_tasks.estimated_duration IS 'Estimated completion time in minutes';
COMMENT ON COLUMN factory_tasks.dependencies IS 'Array of task IDs this task depends on';
COMMENT ON COLUMN factory_tasks.file_paths IS 'Array of file paths affected by this task';
COMMENT ON COLUMN factory_tasks.acceptance_criteria IS 'JSONB criteria for task completion';
COMMENT ON COLUMN factory_tasks.risks IS 'JSONB risk assessment data';
COMMENT ON COLUMN factory_tasks.verification_checklist IS 'JSONB checklist for verification';
COMMENT ON COLUMN factory_tasks.metadata IS 'Additional task metadata';

-- Indexes for tasks
CREATE INDEX IF NOT EXISTS idx_factory_tasks_project_id ON factory_tasks(project_id);
CREATE INDEX IF NOT EXISTS idx_factory_tasks_parent_task_id ON factory_tasks(parent_task_id);
CREATE INDEX IF NOT EXISTS idx_factory_tasks_status ON factory_tasks(status);
CREATE INDEX IF NOT EXISTS idx_factory_tasks_assigned_agent ON factory_tasks(assigned_agent);
CREATE INDEX IF NOT EXISTS idx_factory_tasks_priority ON factory_tasks(priority);
CREATE INDEX IF NOT EXISTS idx_factory_tasks_due_date ON factory_tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_factory_tasks_dependencies ON factory_tasks USING GIN (dependencies);

-- ============================================
-- Table: task_executions
-- Description: Execution history and logs for tasks
-- ============================================
CREATE TABLE IF NOT EXISTS factory_task_executions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL REFERENCES factory_tasks(id) ON DELETE CASCADE,
    agent_id TEXT NOT NULL REFERENCES agents(name) ON DELETE CASCADE,
    session_key TEXT,
    status TEXT NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'completed', 'failed', 'cancelled', 'timeout')),
    output TEXT,
    error_message TEXT,
    tokens_used INTEGER DEFAULT 0,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ
);

COMMENT ON TABLE factory_task_executions IS 'Task execution history and logging';
COMMENT ON COLUMN factory_task_executions.task_id IS 'Reference to executed task';
COMMENT ON COLUMN factory_task_executions.agent_id IS 'Agent that executed the task';
COMMENT ON COLUMN factory_task_executions.session_key IS 'Session identifier for tracking';
COMMENT ON COLUMN factory_task_executions.status IS 'Execution status';
COMMENT ON COLUMN factory_task_executions.output IS 'Execution output/result';
COMMENT ON COLUMN factory_task_executions.error_message IS 'Error details if failed';
COMMENT ON COLUMN factory_task_executions.tokens_used IS 'LLM tokens consumed';

-- Indexes for task_executions
CREATE INDEX IF NOT EXISTS idx_factory_task_executions_task_id ON factory_task_executions(task_id);
CREATE INDEX IF NOT EXISTS idx_factory_task_executions_agent_id ON factory_task_executions(agent_id);
CREATE INDEX IF NOT EXISTS idx_factory_task_executions_status ON factory_task_executions(status);
CREATE INDEX IF NOT EXISTS idx_factory_task_executions_session_key ON factory_task_executions(session_key);
CREATE INDEX IF NOT EXISTS idx_factory_task_executions_created_at ON factory_task_executions(created_at);

-- ============================================
-- Table: file_locks
-- Description: File locking for concurrent task coordination
-- ============================================
CREATE TABLE IF NOT EXISTS factory_file_locks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES factory_projects(id) ON DELETE CASCADE,
    file_path TEXT NOT NULL,
    task_id UUID NOT NULL REFERENCES factory_tasks(id) ON DELETE CASCADE,
    agent_id TEXT NOT NULL REFERENCES agents(name) ON DELETE CASCADE,
    locked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

COMMENT ON TABLE factory_file_locks IS 'File locks to prevent concurrent modifications';
COMMENT ON COLUMN factory_file_locks.project_id IS 'Project containing the file';
COMMENT ON COLUMN factory_file_locks.file_path IS 'Path to locked file';
COMMENT ON COLUMN factory_file_locks.task_id IS 'Task that acquired the lock';
COMMENT ON COLUMN factory_file_locks.agent_id IS 'Agent that acquired the lock';
COMMENT ON COLUMN factory_file_locks.locked_at IS 'When lock was acquired';
COMMENT ON COLUMN factory_file_locks.expires_at IS 'When lock expires (auto-release)';

-- Indexes for file_locks
CREATE INDEX IF NOT EXISTS idx_factory_file_locks_project_id ON factory_file_locks(project_id);
CREATE INDEX IF NOT EXISTS idx_factory_file_locks_file_path ON factory_file_locks(file_path);
CREATE INDEX IF NOT EXISTS idx_factory_file_locks_task_id ON factory_file_locks(task_id);
CREATE INDEX IF NOT EXISTS idx_factory_file_locks_agent_id ON factory_file_locks(agent_id);
CREATE INDEX IF NOT EXISTS idx_factory_file_locks_expires_at ON factory_file_locks(expires_at);

-- Unique constraint removed: partial indexes with NOW() are not supported
-- The cleanup_expired_file_locks() trigger handles expired lock cleanup
-- Application layer should check for existing locks before creating new ones

-- ============================================
-- Table: agent_workload
-- Description: Real-time agent capacity and workload tracking
-- ============================================
CREATE TABLE IF NOT EXISTS factory_agent_workload (
    agent_id TEXT PRIMARY KEY REFERENCES agents(name) ON DELETE CASCADE,
    current_tasks INTEGER NOT NULL DEFAULT 0 CHECK (current_tasks >= 0),
    max_parallel_tasks INTEGER NOT NULL DEFAULT 3 CHECK (max_parallel_tasks > 0),
    current_load DECIMAL(5,2) NOT NULL DEFAULT 0.00 CHECK (current_load >= 0 AND current_load <= 100),
    last_assigned_at TIMESTAMPTZ,
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'busy', 'at_capacity', 'offline', 'maintenance')),
    capabilities_load JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE factory_agent_workload IS 'Real-time agent workload and capacity tracking';
COMMENT ON COLUMN factory_agent_workload.agent_id IS 'Agent identifier (primary key)';
COMMENT ON COLUMN factory_agent_workload.current_tasks IS 'Number of tasks currently assigned';
COMMENT ON COLUMN factory_agent_workload.max_parallel_tasks IS 'Maximum parallel tasks allowed';
COMMENT ON COLUMN factory_agent_workload.current_load IS 'Current workload percentage (0-100)';
COMMENT ON COLUMN factory_agent_workload.last_assigned_at IS 'Last time a task was assigned';
COMMENT ON COLUMN factory_agent_workload.status IS 'Agent availability status';
COMMENT ON COLUMN factory_agent_workload.capabilities_load IS 'Per-capability load tracking (JSONB)';

-- Indexes for agent_workload
CREATE INDEX IF NOT EXISTS idx_factory_agent_workload_status ON factory_agent_workload(status);
CREATE INDEX IF NOT EXISTS idx_factory_agent_workload_load ON factory_agent_workload(current_load);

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

CREATE TRIGGER update_factory_projects_updated_at
    BEFORE UPDATE ON factory_projects
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_factory_templates_updated_at
    BEFORE UPDATE ON factory_templates
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_factory_tasks_updated_at
    BEFORE UPDATE ON factory_tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_factory_task_executions_updated_at
    BEFORE UPDATE ON factory_task_executions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_factory_agent_workload_updated_at
    BEFORE UPDATE ON factory_agent_workload
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Trigger: Auto-cleanup expired file locks
-- ============================================
CREATE OR REPLACE FUNCTION cleanup_expired_file_locks()
RETURNS TRIGGER AS $$
BEGIN
    DELETE FROM factory_file_locks WHERE expires_at < NOW();
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER cleanup_expired_locks_trigger
    AFTER INSERT OR UPDATE ON factory_file_locks
    FOR EACH STATEMENT
    EXECUTE FUNCTION cleanup_expired_file_locks();

-- ============================================
-- Trigger: Update agent workload on task assignment
-- ============================================
CREATE OR REPLACE FUNCTION update_agent_workload_on_task_change()
RETURNS TRIGGER AS $$
DECLARE
    task_count INTEGER;
    max_tasks INTEGER;
    new_load DECIMAL(5,2);
BEGIN
    -- Only proceed if agent assignment changed or status changed to/from in_progress
    IF (TG_OP = 'UPDATE' AND OLD.assigned_agent IS DISTINCT FROM NEW.assigned_agent) OR
       (TG_OP = 'UPDATE' AND (OLD.status != 'in_progress' AND NEW.status = 'in_progress')) OR
       (TG_OP = 'UPDATE' AND (OLD.status = 'in_progress' AND NEW.status != 'in_progress')) OR
       (TG_OP = 'INSERT' AND NEW.status = 'in_progress') THEN
        
        -- Update old agent if reassigned
        IF TG_OP = 'UPDATE' AND OLD.assigned_agent IS NOT NULL THEN
            SELECT COUNT(*) INTO task_count 
            FROM factory_tasks 
            WHERE assigned_agent = OLD.assigned_agent AND status = 'in_progress';
            
            SELECT max_parallel_tasks INTO max_tasks 
            FROM factory_agent_workload 
            WHERE agent_id = OLD.assigned_agent;
            
            IF max_tasks IS NULL THEN max_tasks := 3; END IF;
            new_load := LEAST(100, (task_count::DECIMAL / max_tasks) * 100);
            
            UPDATE factory_agent_workload 
            SET current_tasks = task_count,
                current_load = new_load,
                status = CASE 
                    WHEN task_count = 0 THEN 'available'
                    WHEN task_count >= max_tasks THEN 'at_capacity'
                    ELSE 'busy'
                END
            WHERE agent_id = OLD.assigned_agent;
        END IF;
        
        -- Update new agent
        IF NEW.assigned_agent IS NOT NULL AND NEW.status = 'in_progress' THEN
            SELECT COUNT(*) INTO task_count 
            FROM factory_tasks 
            WHERE assigned_agent = NEW.assigned_agent AND status = 'in_progress';
            
            SELECT max_parallel_tasks INTO max_tasks 
            FROM factory_agent_workload 
            WHERE agent_id = NEW.assigned_agent;
            
            IF max_tasks IS NULL THEN 
                max_tasks := 3;
                -- Create workload entry if not exists
                INSERT INTO factory_agent_workload (agent_id, max_parallel_tasks)
                VALUES (NEW.assigned_agent, 3)
                ON CONFLICT (agent_id) DO NOTHING;
            END IF;
            
            new_load := LEAST(100, (task_count::DECIMAL / max_tasks) * 100);
            
            UPDATE factory_agent_workload 
            SET current_tasks = task_count,
                current_load = new_load,
                last_assigned_at = NOW(),
                status = CASE 
                    WHEN task_count >= max_tasks THEN 'at_capacity'
                    ELSE 'busy'
                END
            WHERE agent_id = NEW.assigned_agent;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_workload_on_task_change
    AFTER INSERT OR UPDATE ON factory_tasks
    FOR EACH ROW
    EXECUTE FUNCTION update_agent_workload_on_task_change();

-- ============================================
-- Trigger: Initialize agent workload entries
-- ============================================
CREATE OR REPLACE FUNCTION initialize_agent_workload()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO factory_agent_workload (agent_id, max_parallel_tasks)
    VALUES (NEW.name, 3)
    ON CONFLICT (agent_id) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER initialize_agent_workload_trigger
    AFTER INSERT ON agents
    FOR EACH ROW
    EXECUTE FUNCTION initialize_agent_workload();

-- ============================================
-- Enable Row Level Security
-- ============================================
ALTER TABLE factory_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE factory_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE factory_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE factory_task_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE factory_file_locks ENABLE ROW LEVEL SECURITY;
ALTER TABLE factory_agent_workload ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS Policies: factory_projects
-- ============================================
DROP POLICY IF EXISTS "Allow read access to factory_projects" ON factory_projects;
CREATE POLICY "Allow read access to factory_projects"
    ON factory_projects
    FOR SELECT
    TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow insert factory_projects" ON factory_projects;
CREATE POLICY "Allow insert factory_projects"
    ON factory_projects
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow update factory_projects" ON factory_projects;
CREATE POLICY "Allow update factory_projects"
    ON factory_projects
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow delete factory_projects" ON factory_projects;
CREATE POLICY "Allow delete factory_projects"
    ON factory_projects
    FOR DELETE
    TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow service role full access to factory_projects" ON factory_projects;
CREATE POLICY "Allow service role full access to factory_projects"
    ON factory_projects
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- RLS Policies: factory_templates
-- ============================================
DROP POLICY IF EXISTS "Allow read access to factory_templates" ON factory_templates;
CREATE POLICY "Allow read access to factory_templates"
    ON factory_templates
    FOR SELECT
    TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow insert factory_templates" ON factory_templates;
CREATE POLICY "Allow insert factory_templates"
    ON factory_templates
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow update factory_templates" ON factory_templates;
CREATE POLICY "Allow update factory_templates"
    ON factory_templates
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow delete factory_templates" ON factory_templates;
CREATE POLICY "Allow delete factory_templates"
    ON factory_templates
    FOR DELETE
    TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow service role full access to factory_templates" ON factory_templates;
CREATE POLICY "Allow service role full access to factory_templates"
    ON factory_templates
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- RLS Policies: factory_tasks
-- ============================================
DROP POLICY IF EXISTS "Allow read access to factory_tasks" ON factory_tasks;
CREATE POLICY "Allow read access to factory_tasks"
    ON factory_tasks
    FOR SELECT
    TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow insert factory_tasks" ON factory_tasks;
CREATE POLICY "Allow insert factory_tasks"
    ON factory_tasks
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow update factory_tasks" ON factory_tasks;
CREATE POLICY "Allow update factory_tasks"
    ON factory_tasks
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow delete factory_tasks" ON factory_tasks;
CREATE POLICY "Allow delete factory_tasks"
    ON factory_tasks
    FOR DELETE
    TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow service role full access to factory_tasks" ON factory_tasks;
CREATE POLICY "Allow service role full access to factory_tasks"
    ON factory_tasks
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- RLS Policies: factory_task_executions
-- ============================================
DROP POLICY IF EXISTS "Allow read access to factory_task_executions" ON factory_task_executions;
CREATE POLICY "Allow read access to factory_task_executions"
    ON factory_task_executions
    FOR SELECT
    TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow insert factory_task_executions" ON factory_task_executions;
CREATE POLICY "Allow insert factory_task_executions"
    ON factory_task_executions
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow update factory_task_executions" ON factory_task_executions;
CREATE POLICY "Allow update factory_task_executions"
    ON factory_task_executions
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role full access to factory_task_executions" ON factory_task_executions;
CREATE POLICY "Allow service role full access to factory_task_executions"
    ON factory_task_executions
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- RLS Policies: factory_file_locks
-- ============================================
DROP POLICY IF EXISTS "Allow read access to factory_file_locks" ON factory_file_locks;
CREATE POLICY "Allow read access to factory_file_locks"
    ON factory_file_locks
    FOR SELECT
    TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow insert factory_file_locks" ON factory_file_locks;
CREATE POLICY "Allow insert factory_file_locks"
    ON factory_file_locks
    FOR INSERT
    TO authenticated
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow delete factory_file_locks" ON factory_file_locks;
CREATE POLICY "Allow delete factory_file_locks"
    ON factory_file_locks
    FOR DELETE
    TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow service role full access to factory_file_locks" ON factory_file_locks;
CREATE POLICY "Allow service role full access to factory_file_locks"
    ON factory_file_locks
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- RLS Policies: factory_agent_workload
-- ============================================
DROP POLICY IF EXISTS "Allow read access to factory_agent_workload" ON factory_agent_workload;
CREATE POLICY "Allow read access to factory_agent_workload"
    ON factory_agent_workload
    FOR SELECT
    TO authenticated
    USING (true);

DROP POLICY IF EXISTS "Allow update factory_agent_workload" ON factory_agent_workload;
CREATE POLICY "Allow update factory_agent_workload"
    ON factory_agent_workload
    FOR UPDATE
    TO authenticated
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS "Allow service role full access to factory_agent_workload" ON factory_agent_workload;
CREATE POLICY "Allow service role full access to factory_agent_workload"
    ON factory_agent_workload
    FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- Seed Data: Default Templates
-- ============================================
INSERT INTO factory_templates (name, slug, category, description, stack, structure, dependencies, agent_allocation_rules) VALUES
    ('Next.js Full-Stack Web App', 'nextjs-fullstack', 'webapp', 'Modern Next.js application with TypeScript, Tailwind, and Supabase', 
     '{"framework": "Next.js", "language": "TypeScript", "styling": "Tailwind CSS", "database": "Supabase"}'::jsonb,
     '{"src/app": "pages", "src/components": "components", "src/lib": "utilities", "tests": "test files"}'::jsonb,
     '{"required": ["next", "react", "react-dom", "typescript"], "dev": ["@types/node", "@types/react", "tailwindcss"]}'::jsonb,
     '{"frontend": "apollo", "backend": "hephaestus", "design": "aphrodite"}'::jsonb),
     
    ('React Native Mobile App', 'react-native-mobile', 'mobile', 'Cross-platform mobile app with React Native and Expo',
     '{"framework": "React Native", "platform": "Expo", "language": "TypeScript"}'::jsonb,
     '{"src/screens": "screen components", "src/navigation": "routing", "src/hooks": "custom hooks"}'::jsonb,
     '{"required": ["react-native", "expo", "@react-navigation/native"]}'::jsonb,
     '{"mobile": "apollo", "design": "aphrodite"}'::jsonb),
     
    ('Express API Service', 'express-api', 'api', 'REST API with Express, TypeScript, and PostgreSQL',
     '{"framework": "Express", "language": "TypeScript", "database": "PostgreSQL"}'::jsonb,
     '{"src/routes": "API routes", "src/models": "data models", "src/middleware": "middleware"}'::jsonb,
     '{"required": ["express", "pg", "cors", "dotenv"]}'::jsonb,
     '{"backend": "hephaestus", "database": "hephaestus"}'::jsonb),
     
    ('Python Microservice', 'python-microservice', 'microservice', 'FastAPI-based microservice with async support',
     '{"framework": "FastAPI", "language": "Python", "async": true}'::jsonb,
     '{"app": "main application", "routers": "API endpoints", "models": "Pydantic models"}'::jsonb,
     '{"required": ["fastapi", "uvicorn", "pydantic"]}'::jsonb,
     '{"backend": "hephaestus"}'::jsonb),
     
    ('TypeScript Library', 'typescript-library', 'library', 'Reusable TypeScript library with testing setup',
     '{"language": "TypeScript", "type": "library"}'::jsonb,
     '{"src": "source code", "tests": "test files", "dist": "compiled output"}'::jsonb,
     '{"required": ["typescript"], "dev": ["jest", "@types/node"]}'::jsonb,
     '{"development": "apollo"}'::jsonb)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    category = EXCLUDED.category,
    description = EXCLUDED.description,
    stack = EXCLUDED.stack,
    structure = EXCLUDED.structure,
    dependencies = EXCLUDED.dependencies,
    agent_allocation_rules = EXCLUDED.agent_allocation_rules;

-- ============================================
-- Initialize workload for existing agents
-- ============================================
INSERT INTO factory_agent_workload (agent_id, max_parallel_tasks)
SELECT name, 3 FROM agents
ON CONFLICT (agent_id) DO NOTHING;
