import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { SeedData, ValidationResult } from "./types";

export function loadSeedData(path = resolve(process.cwd(), "data", "seed.json")): SeedData {
  return JSON.parse(readFileSync(path, "utf8")) as SeedData;
}

export function validateSeedData(seed: SeedData): ValidationResult {
  const problems: string[] = [];
  const disclaimer = seed.disclaimer.toLowerCase();

  if (!disclaimer.includes("synthetic") || !disclaimer.includes("clean-room")) {
    problems.push("seed disclaimer must state synthetic clean-room boundaries");
  }

  const requiredCollections: Array<[string, unknown[]]> = [
    ["operators", seed.operators],
    ["legacyApplications", seed.legacyApplications],
    ["processes", seed.processes],
    ["screenFlows", seed.screenFlows],
    ["tasks", seed.tasks],
    ["runbooks", seed.runbooks],
    ["replayCases", seed.replayCases],
    ["auditEvents", seed.auditEvents]
  ];

  for (const [name, collection] of requiredCollections) {
    if (!Array.isArray(collection) || collection.length === 0) {
      problems.push(`${name} must contain at least one synthetic fixture`);
    }
  }

  const applicationIds = new Set(seed.legacyApplications.map((app) => app.id));
  const processIds = new Set(seed.processes.map((process) => process.id));
  const flowIds = new Set(seed.screenFlows.map((flow) => flow.id));
  const runbookIds = new Set(seed.runbooks.map((runbook) => runbook.id));
  const operatorIds = new Set(seed.operators.map((operator) => operator.id));

  for (const operator of seed.operators) {
    if (!operator.accessTier.includes("sandbox")) {
      problems.push(`${operator.id} must be sandbox-only`);
    }
  }

  for (const app of seed.legacyApplications) {
    if (!app.connector.startsWith("mock-")) {
      problems.push(`${app.id} connector must be mocked`);
    }
    if (app.constraints.length === 0) {
      problems.push(`${app.id} must list safety constraints`);
    }
  }

  for (const process of seed.processes) {
    for (const appId of process.applicationIds) {
      if (!applicationIds.has(appId)) {
        problems.push(`${process.id} references missing application ${appId}`);
      }
    }
  }

  for (const flow of seed.screenFlows) {
    if (!processIds.has(flow.processId)) {
      problems.push(`${flow.id} references missing process ${flow.processId}`);
    }
    for (const step of flow.steps) {
      if (!applicationIds.has(step.appId)) {
        problems.push(`${flow.id} step ${step.order} references missing application ${step.appId}`);
      }
      if (!step.fallback.toLowerCase().match(/human|stop|pause|route|discard|notify/)) {
        problems.push(`${flow.id} step ${step.order} must include a safe fallback`);
      }
    }
  }

  for (const task of seed.tasks) {
    if (!processIds.has(task.processId)) {
      problems.push(`${task.id} references missing process ${task.processId}`);
    }
    if (!runbookIds.has(task.assignedRunbookId)) {
      problems.push(`${task.id} references missing runbook ${task.assignedRunbookId}`);
    }
  }

  for (const replay of seed.replayCases) {
    if (!flowIds.has(replay.flowId)) {
      problems.push(`${replay.id} references missing flow ${replay.flowId}`);
    }
    if (!operatorIds.has(replay.operatorId)) {
      problems.push(`${replay.id} references missing operator ${replay.operatorId}`);
    }
    if (replay.assertions.length === 0 || replay.assertions.some((assertion) => !assertion.passed)) {
      problems.push(`${replay.id} must contain passing clean-room safety assertions`);
    }
  }

  for (const auditEvent of seed.auditEvents) {
    if (!auditEvent.notes.toLowerCase().match(/fixture|dry-run|synthetic|local|mock|human/)) {
      problems.push(`${auditEvent.id} must describe a synthetic or mocked audit boundary`);
    }
  }

  return { ok: problems.length === 0, problems };
}
