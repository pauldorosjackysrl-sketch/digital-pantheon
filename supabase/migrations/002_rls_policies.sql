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
