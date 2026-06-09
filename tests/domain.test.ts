import assert from "node:assert/strict";
import { test } from "node:test";
import { validateSeedData } from "../src/data";
import { buildFlowPreview, countHumanFallbacks } from "../src/flowBuilder";
import { buildApplicationInventory } from "../src/inventory";
import { renderDemo } from "../src/report";
import { summarizeAudit } from "../src/replayAudit";
import { summarizeQueue } from "../src/taskQueue";
import type { SeedData } from "../src/types";
import { loadSeedData } from "../src/data";

const seed: SeedData = loadSeedData();

test("seed data is internally linked and clean-room safe", () => {
  const result = validateSeedData(seed);
  assert.equal(result.ok, true, result.problems.join("; "));
});

test("application inventory uses only mocked connectors", () => {
  const inventory = buildApplicationInventory(seed);
  assert.equal(inventory.length, 3);
  assert.equal(inventory.every((row) => row.app.connector.startsWith("mock-")), true);
  assert.equal(inventory.every((row) => row.mockReady), true);
});

test("flow builder provides deterministic previews and safe fallbacks", () => {
  const preview = buildFlowPreview(seed, "flow-invoice-match");
  assert.equal(preview.validation.ok, true);
  assert.equal(preview.steps.length, 4);
  assert.equal(countHumanFallbacks(preview.flow.steps) >= 2, true);
  assert.match(preview.plannerNotes[0], /Local planner suggestion/);
});

test("queue prioritization favors high-priority queued work", () => {
  const queue = summarizeQueue(seed);
  assert.equal(queue.highestPriorityTask?.id, "task-002");
  assert.equal(queue.dryRunDispatches[0]?.mode, "dry-run");
  assert.match(queue.dryRunDispatches[0]?.message ?? "", /no real desktop/);
});

test("audit summary preserves review and local-only boundaries", () => {
  const audit = summarizeAudit(seed);
  assert.equal(audit.totalEvents, 4);
  assert.equal(audit.humanReviewEvents.length >= 1, true);
  assert.equal(audit.localOnlyEvents.length, 4);
});

test("demo output includes major product concept areas", () => {
  const output = renderDemo(seed);
  assert.match(output, /Onboarding/);
  assert.match(output, /App and Process Inventory/);
  assert.match(output, /Screen-Flow Builder/);
  assert.match(output, /Desktop Task Queue/);
  assert.match(output, /Bot Runbooks/);
  assert.match(output, /QA Replay and Audit/);
  assert.match(output, /PASS/);
});
