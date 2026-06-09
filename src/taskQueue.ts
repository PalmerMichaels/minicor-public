import { MockRpaQueueConnector } from "./mockConnectors";
import type { MockDispatchResult } from "./mockConnectors";
import type { QueueTask, SeedData, TaskPriority, TaskState } from "./types";

export interface QueueSummary {
  total: number;
  byState: Record<TaskState, number>;
  highestPriorityTask?: QueueTask;
  dryRunDispatches: MockDispatchResult[];
}

const priorityWeight: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1
};

export function rankTasks(tasks: QueueTask[]): QueueTask[] {
  return [...tasks].sort((a, b) => {
    const priorityDelta = priorityWeight[b.priority] - priorityWeight[a.priority];
    if (priorityDelta !== 0) {
      return priorityDelta;
    }
    return a.dueInMinutes - b.dueInMinutes;
  });
}

export function summarizeQueue(seed: SeedData): QueueSummary {
  const byState: Record<TaskState, number> = {
    queued: 0,
    running: 0,
    completed: 0,
    blocked: 0
  };

  for (const task of seed.tasks) {
    byState[task.state] += 1;
  }

  const connector = new MockRpaQueueConnector();
  const rankedQueuedTasks = rankTasks(seed.tasks.filter((task) => task.state === "queued"));

  return {
    total: seed.tasks.length,
    byState,
    highestPriorityTask: rankedQueuedTasks[0],
    dryRunDispatches: rankedQueuedTasks.slice(0, 2).map((task) => connector.dryRunDispatch(task))
  };
}
