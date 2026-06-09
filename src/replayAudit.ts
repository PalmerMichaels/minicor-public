import type { AuditEvent, ReplayCase, SeedData } from "./types";

export interface ReplaySummary {
  caseId: string;
  flowTitle: string;
  operatorName: string;
  result: string;
  passedAssertions: number;
  observations: string[];
}

export interface AuditSummary {
  totalEvents: number;
  outcomes: Record<string, number>;
  humanReviewEvents: AuditEvent[];
  localOnlyEvents: AuditEvent[];
}

export function replayCases(seed: SeedData): ReplaySummary[] {
  return seed.replayCases.map((replay) => summarizeReplay(seed, replay));
}

export function summarizeReplay(seed: SeedData, replay: ReplayCase): ReplaySummary {
  const flow = seed.screenFlows.find((candidate) => candidate.id === replay.flowId);
  const operator = seed.operators.find((candidate) => candidate.id === replay.operatorId);

  return {
    caseId: replay.id,
    flowTitle: flow?.title ?? replay.flowId,
    operatorName: operator?.name ?? replay.operatorId,
    result: replay.result,
    passedAssertions: replay.assertions.filter((assertion) => assertion.passed).length,
    observations: replay.observations
  };
}

export function summarizeAudit(seed: SeedData): AuditSummary {
  const outcomes: Record<string, number> = {};
  for (const event of seed.auditEvents) {
    outcomes[event.outcome] = (outcomes[event.outcome] ?? 0) + 1;
  }

  return {
    totalEvents: seed.auditEvents.length,
    outcomes,
    humanReviewEvents: seed.auditEvents.filter((event) => event.outcome === "needs-review" || event.notes.toLowerCase().includes("human")),
    localOnlyEvents: seed.auditEvents.filter((event) => event.notes.toLowerCase().match(/dry-run|synthetic|local|mock|fixture/))
  };
}
