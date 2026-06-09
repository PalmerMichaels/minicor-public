import { MockDesktopConnector, MockPlannerConnector } from "./mockConnectors";
import type { FlowStep, ScreenFlow, SeedData, ValidationResult } from "./types";

export interface FlowPreview {
  flow: ScreenFlow;
  processName: string;
  steps: string[];
  plannerNotes: string[];
  validation: ValidationResult;
}

const allowedActions = new Set(["read", "type", "compare", "write-note", "handoff"]);

export function validateFlow(flow: ScreenFlow): ValidationResult {
  const problems: string[] = [];
  const seenOrders = new Set<number>();

  for (const step of flow.steps) {
    if (seenOrders.has(step.order)) {
      problems.push(`duplicate step order ${step.order}`);
    }
    seenOrders.add(step.order);

    if (!allowedActions.has(step.action)) {
      problems.push(`step ${step.order} uses unsupported action ${step.action}`);
    }
    if (step.fallback.trim().length < 12) {
      problems.push(`step ${step.order} must have a meaningful fallback`);
    }
  }

  return { ok: problems.length === 0, problems };
}

export function buildFlowPreview(seed: SeedData, flowId: string): FlowPreview {
  const flow = seed.screenFlows.find((candidate) => candidate.id === flowId);
  if (!flow) {
    throw new Error(`Unknown synthetic flow: ${flowId}`);
  }

  const process = seed.processes.find((candidate) => candidate.id === flow.processId);
  const desktop = new MockDesktopConnector(seed);
  const planner = new MockPlannerConnector();
  const sortedSteps = [...flow.steps].sort((a, b) => a.order - b.order);

  return {
    flow: { ...flow, steps: sortedSteps },
    processName: process?.name ?? flow.processId,
    steps: sortedSteps.map((step) => desktop.previewStep(step)),
    plannerNotes: sortedSteps.map((step) => planner.suggestNextStep(step)),
    validation: validateFlow({ ...flow, steps: sortedSteps })
  };
}

export function countHumanFallbacks(steps: FlowStep[]): number {
  return steps.filter((step) => step.fallback.toLowerCase().includes("human") || step.fallback.toLowerCase().includes("reviewer")).length;
}
