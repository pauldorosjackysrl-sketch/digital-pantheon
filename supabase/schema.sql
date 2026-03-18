-- ====================================
-- Digital Pantheon - Supabase Schema
-- ====================================
-- Run this in Supabase SQL Editor to initialize the database

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ====================================
-- Agents Table
-- ====================================
CREATE TABLE IF NOT EXISTS agents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  emoji TEXT DEFAULT '🔨',
  status TEXT DEFAULT 'standby' CHECK (status IN ('standby', 'working', 'offline', 'error')),
  description TEXT,
  capabilities TEXT[] DEFAULT '{}',
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================
-- Tasks Table
-- ====================================
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'inbox' CHECK (status IN ('inbox', 'assigned', 'in_progress', 'testing', 'review', 'done', 'cancelled')),
  assignee UUID REFERENCES agents(id) ON DELETE SET NULL,
  priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  metadata JSONB DEFAULT '{}',
  due_date TIMESTAMP WITH TIME ZONE,
  created_by UUID REFERENCES agents(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================
-- Task Activities Table (Audit Log)
-- ====================================
CREATE TABLE IF NOT EXISTS task_activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  agent_id UUID REFERENCES agents(id) ON DELETE SET NULL,
  activity_type TEXT NOT NULL,
  message TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================
-- Task Deliverables Table (Files/Artifacts)
-- ====================================
CREATE TABLE IF NOT EXISTS task_deliverables (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  task_id UUID NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  deliverable_type TEXT NOT NULL CHECK (deliverable_type IN ('file', 'url', 'code', 'document', 'image', 'other')),
  title TEXT NOT NULL,
  path TEXT,
  url TEXT,
  description TEXT,
  file_size INTEGER,
  mime_type TEXT,
  metadata JSONB DEFAULT '{}',
  created_by UUID REFERENCES agents(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ====================================
-- Indexes for Performance
-- ====================================
CREATE INDEX IF NOT EXISTS idx_agents_status ON agents(status);
CREATE INDEX IF NOT EXISTS idx_agents_role ON agents(role);

CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee ON tasks(assignee);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_task_activities_task_id ON task_activities(task_id);
CREATE INDEX IF NOT EXISTS idx_task_activities_created_at ON task_activities(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_task_activities_agent_id ON task_activities(agent_id);

CREATE INDEX IF NOT EXISTS idx_task_deliverables_task_id ON task_deliverables(task_id);
CREATE INDEX IF NOT EXISTS idx_task_deliverables_type ON task_deliverables(deliverable_type);

-- ====================================
-- Full-Text Search Indexes
-- ====================================
CREATE INDEX IF NOT EXISTS idx_tasks_title_trgm ON tasks USING gin(title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_tasks_description_trgm ON tasks USING gin(description gin_trgm_ops);

-- ====================================
-- Functions
-- ====================================

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers
CREATE TRIGGER update_agents_updated_at BEFORE UPDATE ON agents
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tasks_updated_at BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Log task activity function
CREATE OR REPLACE FUNCTION log_task_activity(
  p_task_id UUID,
  p_agent_id UUID,
  p_activity_type TEXT,
  p_message TEXT,
  p_metadata JSONB DEFAULT '{}'
)
RETURNS UUID AS $$
DECLARE
  v_activity_id UUID;
BEGIN
  INSERT INTO task_activities (task_id, agent_id, activity_type, message, metadata)
  VALUES (p_task_id, p_agent_id, p_activity_type, p_message, p_metadata)
  RETURNING id INTO v_activity_id;
  
  RETURN v_activity_id;
END;
$$ LANGUAGE plpgsql;

-- ====================================
-- Row Level Security (RLS) Policies
-- ====================================

-- Enable RLS on all tables
ALTER TABLE agents ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE task_deliverables ENABLE ROW LEVEL SECURITY;

-- Create policies (allow all for service role, authenticated read)
CREATE POLICY "Allow full access to service role" ON agents
  FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Allow full access to service role" ON tasks
  FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Allow full access to service role" ON task_activities
  FOR ALL TO service_role USING (true) WITH CHECK (true);

CREATE POLICY "Allow full access to service role" ON task_deliverables
  FOR ALL TO service_role USING (true) WITH CHECK (true);

-- Authenticated users can read
CREATE POLICY "Allow read access to authenticated users" ON agents
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow read access to authenticated users" ON tasks
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow read access to authenticated users" ON task_activities
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Allow read access to authenticated users" ON task_deliverables
  FOR SELECT TO authenticated USING (true);

-- ====================================
-- Seed Data - Pantheon Agents
-- ====================================
INSERT INTO agents (name, role, emoji, status, description, capabilities, metadata) VALUES
  ('Zeus', 'Master Agent', '⚡', 'standby', 'King of the Pantheon. Coordinates all agents and makes high-level decisions.', 
   ARRAY['orchestration', 'planning', 'decision_making', 'coordination'], 
   '{"authority": "master", "reports_to": null}'::jsonb),
  
  ('Athena', 'Strategy Agent', '🦉', 'standby', 'Goddess of wisdom. Handles planning, research, and strategic decisions.',
   ARRAY['research', 'analysis', 'planning', 'strategy', 'architecture'],
   '{"authority": "high", "reports_to": "Zeus"}'::jsonb),
  
  ('Hephaestus', 'DevOps & Backend', '🔨', 'standby', 'The divine smith. Forges robust backends and infrastructure.',
   ARRAY['infrastructure', 'api_development', 'databases', 'devops', 'backend'],
   '{"authority": "medium", "reports_to": "Zeus"}'::jsonb),
  
  ('Apollo', 'Frontend & UI', '🎵', 'standby', 'God of light and arts. Creates beautiful user interfaces.',
   ARRAY['frontend', 'ui_design', 'ux', 'react', 'typescript', 'styling'],
   '{"authority": "medium", "reports_to": "Zeus"}'::jsonb),
  
  ('Hermes', 'Integration & Communication', '👟', 'standby', 'Messenger of the gods. Handles integrations and messaging.',
   ARRAY['integrations', 'webhooks', 'messaging', 'api_connections', 'notifications'],
   '{"authority": "medium", "reports_to": "Zeus"}'::jsonb),
  
  ('Hades', 'Data & Persistence', '💀', 'standby', 'Lord of the underworld. Manages data, storage, and persistence.',
   ARRAY['databases', 'storage', 'data_pipeline', 'analytics', 'archival'],
   '{"authority": "medium", "reports_to": "Zeus"}'::jsonb)

ON CONFLICT (id) DO NOTHING;
