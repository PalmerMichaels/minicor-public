import type { Runbook, SeedData } from "./types";

export interface RunbookCard {
  id: string;
  title: string;
  guardrailCount: number;
  stepCount: number;
  escalation: string;
  readiness: "ready-for-dry-run" | "needs-guardrails";
}

export function buildRunbookCards(seed: SeedData): RunbookCard[] {
  return seed.runbooks.map((runbook) => ({
    id: runbook.id,
    title: runbook.title,
    guardrailCount: runbook.guardrails.length,
    stepCount: runbook.steps.length,
    escalation: runbook.escalation,
    readiness: runbook.guardrails.length >= 3 ? "ready-for-dry-run" : "needs-guardrails"
  }));
}

export function formatRunbook(runbook: Runbook): string[] {
  return [
    `${runbook.title} (${runbook.id})`,
    `Intents: ${runbook.intents.join("; ")}`,
    `Guardrails: ${runbook.guardrails.join("; ")}`,
    `Steps: ${runbook.steps.join(" -> ")}`,
    `Escalation: ${runbook.escalation}`
  ];
}
