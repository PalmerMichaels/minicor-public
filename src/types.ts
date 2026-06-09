export type TrainingStatus = "ready" | "shadowing" | "needs-review";
export type RiskLevel = "low" | "medium" | "high";
export type TaskPriority = "low" | "medium" | "high";
export type TaskState = "queued" | "running" | "completed" | "blocked";
export type ReplayResult = "pass" | "needs-review" | "fail";

export interface Operator {
  id: string;
  name: string;
  role: string;
  region: string;
  desktopProfile: string;
  trainingStatus: TrainingStatus;
  accessTier: string;
}

export interface Screen {
  id: string;
  title: string;
  fields: string[];
}

export interface LegacyApplication {
  id: string;
  name: string;
  category: string;
  ownerTeam: string;
  connector: string;
  constraints: string[];
  screens: Screen[];
}

export interface ProcessDefinition {
  id: string;
  name: string;
  ownerTeam: string;
  frequency: string;
  risk: RiskLevel;
  applicationIds: string[];
  steps: string[];
}

export interface FlowStep {
  order: number;
  appId: string;
  screenId: string;
  action: string;
  control: string;
  expected: string;
  fallback: string;
}

export interface ScreenFlow {
  id: string;
  processId: string;
  title: string;
  trigger: string;
  steps: FlowStep[];
}

export interface QueueTask {
  id: string;
  processId: string;
  priority: TaskPriority;
  state: TaskState;
  dueInMinutes: number;
  assignedRunbookId: string;
  payload: Record<string, string | number | boolean>;
}

export interface Runbook {
  id: string;
  title: string;
  intents: string[];
  guardrails: string[];
  steps: string[];
  escalation: string;
}

export interface ReplayAssertion {
  name: string;
  passed: boolean;
}

export interface ReplayCase {
  id: string;
  flowId: string;
  result: ReplayResult;
  operatorId: string;
  observations: string[];
  assertions: ReplayAssertion[];
}

export interface AuditEvent {
  id: string;
  at: string;
  actorId: string;
  action: string;
  target: string;
  outcome: "success" | "needs-review" | "failure";
  notes: string;
}

export interface SeedData {
  disclaimer: string;
  operators: Operator[];
  legacyApplications: LegacyApplication[];
  processes: ProcessDefinition[];
  screenFlows: ScreenFlow[];
  tasks: QueueTask[];
  runbooks: Runbook[];
  replayCases: ReplayCase[];
  auditEvents: AuditEvent[];
}

export interface ValidationResult {
  ok: boolean;
  problems: string[];
}
