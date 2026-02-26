export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
// Frontend display labels (used for grouping in SpreadsheetView)
export type Status = 'To Do' | 'In Progress' | 'Done' | 'Review';
export type ItemType = 'task' | 'project';

export interface Assignee {
  id: string;
  name: string;
  avatar?: string;
}

/**
 * Unified frontend model for both tasks and projects.
 * Field names and values align with the actual backend API responses.
 *
 * Task API fields:  id, title, assignee_id, status, priority, description, result, issues
 * Project API fields: id, name, owner_id, start_date, end_date, status, priority, description, budget
 */
export interface ProjectItem {
  // ── shared ──────────────────────────────────────────────────────────────
  id: string;          // prefixed: "TASK-{n}" or "PRJ-{n}"
  taskId?: string;     // raw numeric id as string
  name: string;        // task → title, project → name
  status: Status;      // mapped from backend UPPER_SNAKE to frontend display label
  priority: Priority;  // backend uppercase: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  description?: string;
  type: ItemType;

  // ── task-specific ────────────────────────────────────────────────────────
  assignee_id?: number;   // backend: assignee_id
  assignee?: Assignee | null; // resolved display object (name/avatar)
  project_id?: number;    // backend: project_id (which project the task belongs to)
  projectName?: string;   // resolved display name of the project
  result?: string;
  issues?: string;

  // ── project-specific ─────────────────────────────────────────────────────
  start_date?: string | null;  // ISO date string
  end_date?: string | null;    // ISO date string (replaces old "deadline")
  budget?: number;             // project budget (replaces old "totalCost" for projects)
  owner_id?: number;           // project owner/manager

  // ── legacy compat (kept so downstream consumers don't break immediately) ──
  deadline?: string | null;    // @deprecated – use end_date for projects
  totalCost?: number;          // @deprecated – use budget for projects
}
