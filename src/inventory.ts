import type { LegacyApplication, ProcessDefinition, SeedData } from "./types";

export interface ApplicationInventoryRow {
  app: LegacyApplication;
  processCount: number;
  screenCount: number;
  mockReady: boolean;
}

export interface ProcessInventoryRow {
  process: ProcessDefinition;
  appNames: string[];
  automationCandidate: "assist" | "replay-first" | "queue-only";
}

export function buildApplicationInventory(seed: SeedData): ApplicationInventoryRow[] {
  return seed.legacyApplications.map((app) => ({
    app,
    processCount: seed.processes.filter((process) => process.applicationIds.includes(app.id)).length,
    screenCount: app.screens.length,
    mockReady: app.connector.startsWith("mock-") && app.constraints.some((constraint) => isSafeConstraint(constraint))
  }));
}

export function buildProcessInventory(seed: SeedData): ProcessInventoryRow[] {
  return seed.processes.map((process) => {
    const appNames = process.applicationIds.map((appId) => seed.legacyApplications.find((app) => app.id === appId)?.name ?? appId);
    return {
      process,
      appNames,
      automationCandidate: classifyAutomationCandidate(process)
    };
  });
}

function classifyAutomationCandidate(process: ProcessDefinition): "assist" | "replay-first" | "queue-only" {
  if (process.risk === "high") {
    return "replay-first";
  }
  if (process.frequency === "per release") {
    return "queue-only";
  }
  return "assist";
}

function isSafeConstraint(constraint: string): boolean {
  return ["synthetic", "mock", "sandbox", "fixture", "no production"].some((marker) => constraint.includes(marker));
}
