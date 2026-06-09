import { validateSeedData } from "./data";
import { buildFlowPreview, countHumanFallbacks } from "./flowBuilder";
import { buildApplicationInventory, buildProcessInventory } from "./inventory";
import { summarizeOnboarding } from "./onboarding";
import { replayCases, summarizeAudit } from "./replayAudit";
import { buildRunbookCards } from "./runbooks";
import { summarizeQueue } from "./taskQueue";
import type { SeedData } from "./types";

export function renderDemo(seed: SeedData): string {
  const sections = [
    renderHeader(seed),
    renderOnboarding(seed),
    renderInventory(seed),
    renderFlow(seed, "flow-invoice-match"),
    renderQueue(seed),
    renderRunbooks(seed),
    renderReplayAndAudit(seed),
    renderValidation(seed)
  ];

  return sections.join("\n\n");
}

export function renderHeader(seed: SeedData): string {
  return [
    "LegacyOps Lab - clean-room desktop RPA demo",
    "================================================",
    seed.disclaimer,
    "All connectors are local mocks and every workflow is a dry run."
  ].join("\n");
}

export function renderOnboarding(seed: SeedData): string {
  const summary = summarizeOnboarding(seed);
  return [
    "Onboarding",
    `Operators: ${summary.totalOperators}; ready: ${summary.readyOperators}; review/shadowing: ${summary.reviewOperators.length}`,
    `Training mix: ready=${summary.byTrainingStatus.ready}, shadowing=${summary.byTrainingStatus.shadowing}, needs-review=${summary.byTrainingStatus["needs-review"]}`,
    `Sandbox desktop profiles: ${summary.desktopProfiles.join(", ")}`
  ].join("\n");
}

export function renderInventory(seed: SeedData): string {
  const apps = buildApplicationInventory(seed).map((row) => `- ${row.app.name}: ${row.screenCount} synthetic screens, ${row.processCount} processes, connector=${row.app.connector}, mockReady=${row.mockReady}`);
  const processes = buildProcessInventory(seed).map((row) => `- ${row.process.name}: ${row.automationCandidate}, risk=${row.process.risk}, apps=${row.appNames.join(" + ")}`);

  return ["App and Process Inventory", ...apps, "Process candidates", ...processes].join("\n");
}

export function renderFlow(seed: SeedData, flowId: string): string {
  const preview = buildFlowPreview(seed, flowId);
  return [
    `Screen-Flow Builder: ${preview.flow.title}`,
    `Process: ${preview.processName}; trigger: ${preview.flow.trigger}`,
    `Validation: ${preview.validation.ok ? "pass" : preview.validation.problems.join("; ")}`,
    `Human-safe fallbacks: ${countHumanFallbacks(preview.flow.steps)}`,
    ...preview.steps,
    "Planner notes",
    ...preview.plannerNotes.map((note) => `- ${note}`)
  ].join("\n");
}

export function renderQueue(seed: SeedData): string {
  const queue = summarizeQueue(seed);
  const dispatchLines = queue.dryRunDispatches.map((dispatch) => `- ${dispatch.message}`);
  return [
    "Desktop Task Queue",
    `Tasks: ${queue.total}; queued=${queue.byState.queued}, running=${queue.byState.running}, blocked=${queue.byState.blocked}, completed=${queue.byState.completed}`,
    `Next queued task: ${queue.highestPriorityTask?.id ?? "none"}`,
    "Dry-run dispatch preview",
    ...dispatchLines
  ].join("\n");
}

export function renderRunbooks(seed: SeedData): string {
  const cards = buildRunbookCards(seed).map((card) => `- ${card.title}: ${card.stepCount} steps, ${card.guardrailCount} guardrails, ${card.readiness}, escalation=${card.escalation}`);
  return ["Bot Runbooks", ...cards].join("\n");
}

export function renderReplayAndAudit(seed: SeedData): string {
  const replayLines = replayCases(seed).map((replay) => `- ${replay.caseId}: ${replay.flowTitle}, result=${replay.result}, assertions=${replay.passedAssertions}, operator=${replay.operatorName}`);
  const audit = summarizeAudit(seed);
  return [
    "QA Replay and Audit",
    ...replayLines,
    `Audit events: ${audit.totalEvents}; success=${audit.outcomes.success ?? 0}; needs-review=${audit.outcomes["needs-review"] ?? 0}`,
    `Local/mock/fixture scoped events: ${audit.localOnlyEvents.length}`,
    `Human review events: ${audit.humanReviewEvents.length}`
  ].join("\n");
}

export function renderValidation(seed: SeedData): string {
  const result = validateSeedData(seed);
  return [
    "Validation",
    result.ok ? "PASS: seed data is synthetic, internally linked, and mock-only." : `FAIL: ${result.problems.join("; ")}`
  ].join("\n");
}
