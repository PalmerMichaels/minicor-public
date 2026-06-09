import type { FlowStep, QueueTask, Screen, SeedData } from "./types";

export interface MockScreenCapture {
  screenId: string;
  title: string;
  fields: string[];
  notice: string;
}

export interface MockDispatchResult {
  taskId: string;
  connector: string;
  mode: "dry-run";
  message: string;
}

export class MockDesktopConnector {
  constructor(private readonly seed: SeedData) {}

  listSyntheticWindows(): string[] {
    return this.seed.legacyApplications.flatMap((app) => app.screens.map((screen) => `${app.name}: ${screen.title}`));
  }

  captureScreen(screenId: string): MockScreenCapture {
    const screen = this.findScreen(screenId);
    return {
      screenId: screen.id,
      title: screen.title,
      fields: screen.fields,
      notice: "Mock capture from seed data only; no desktop screen was read."
    };
  }

  previewStep(step: FlowStep): string {
    const capture = this.captureScreen(step.screenId);
    return `${step.order}. ${step.action} '${step.control}' on ${capture.title}; expect ${step.expected}; fallback: ${step.fallback}`;
  }

  private findScreen(screenId: string): Screen {
    for (const app of this.seed.legacyApplications) {
      const screen = app.screens.find((candidate) => candidate.id === screenId);
      if (screen) {
        return screen;
      }
    }
    throw new Error(`Unknown synthetic screen: ${screenId}`);
  }
}

export class MockRpaQueueConnector {
  dryRunDispatch(task: QueueTask): MockDispatchResult {
    return {
      taskId: task.id,
      connector: "mock-rpa-queue",
      mode: "dry-run",
      message: `Would dispatch ${task.id} for ${task.processId}; no real desktop, credential, or queue action was executed.`
    };
  }
}

export class MockPlannerConnector {
  suggestNextStep(step: FlowStep): string {
    return `Local planner suggestion: verify '${step.control}', then keep fallback '${step.fallback}' available before moving on.`;
  }
}
