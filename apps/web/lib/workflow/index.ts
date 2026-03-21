// @ts-nocheck
// ============================================================================
// Workflow Engine - Agent Task Orchestration
// ============================================================================

// Export all types
export * from './types';

// Export task allocator functions
export {
  assignTaskToAgent,
  getTaskAssignment,
  releaseTaskAssignment,
} from './taskAllocator';

// Export file lock manager functions
export {
  acquireFileLock,
  releaseFileLock,
  checkFileLock,
  getTaskLocks,
  extendLock,
  cleanupExpiredLocks,
} from './fileLockManager';

// Export agent spawner functions
export {
  spawnAgentForTask,
  getSessionStatus,
  cancelSession,
  getSessionLogs,
} from './agentSpawner';

// Export workflow runner functions
export {
  executeReadyTasks,
  getWorkflowSummary,
  retryTask,
  cancelTask,
} from './workflowRunner';

// Export template selector functions
export {
  selectTemplate,
  getAvailableTemplates,
  getTemplateById,
  validateTemplate,
} from './templateSelector';

// Re-export WorkflowEngineError for error handling
export { WorkflowEngineError } from './types';
