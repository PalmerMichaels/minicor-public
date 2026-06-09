#!/usr/bin/env node
import { loadSeedData, validateSeedData } from "./data";
import { buildFlowPreview } from "./flowBuilder";
import { renderDemo, renderFlow, renderInventory, renderQueue, renderReplayAndAudit, renderRunbooks, renderValidation } from "./report";
import type { SeedData } from "./types";

type Command = "demo" | "inventory" | "flow" | "queue" | "runbooks" | "replay" | "validate" | "help";

export function runCli(args: string[], seed: SeedData = loadSeedData()): string {
  const command = normalizeCommand(args[0]);

  switch (command) {
    case "demo":
      return renderDemo(seed);
    case "inventory":
      return renderInventory(seed);
    case "flow": {
      const flowId = args[1] ?? seed.screenFlows[0]?.id;
      buildFlowPreview(seed, flowId);
      return renderFlow(seed, flowId);
    }
    case "queue":
      return renderQueue(seed);
    case "runbooks":
      return renderRunbooks(seed);
    case "replay":
      return renderReplayAndAudit(seed);
    case "validate": {
      const result = validateSeedData(seed);
      const rendered = renderValidation(seed);
      if (!result.ok) {
        throw new Error(rendered);
      }
      return rendered;
    }
    case "help":
      return renderHelp();
  }
}

function normalizeCommand(value: string | undefined): Command {
  const command = value ?? "demo";
  if (["demo", "inventory", "flow", "queue", "runbooks", "replay", "validate", "help"].includes(command)) {
    return command as Command;
  }
  return "help";
}

function renderHelp(): string {
  return [
    "legacyops-lab commands:",
    "  demo                 run the full clean-room scenario",
    "  inventory            show synthetic app/process inventory",
    "  flow [flow-id]       preview a mocked screen flow",
    "  queue                show dry-run desktop task queue",
    "  runbooks             list bot runbooks and guardrails",
    "  replay               summarize QA replay and audit events",
    "  validate             verify seed data and clean-room boundaries"
  ].join("\n");
}

if (require.main === module) {
  try {
    console.log(runCli(process.argv.slice(2)));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
