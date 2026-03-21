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
