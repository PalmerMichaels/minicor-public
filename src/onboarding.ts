import type { Operator, SeedData, TrainingStatus } from "./types";

export interface OnboardingSummary {
  totalOperators: number;
  readyOperators: number;
  reviewOperators: Operator[];
  byTrainingStatus: Record<TrainingStatus, number>;
  desktopProfiles: string[];
}

export function summarizeOnboarding(seed: SeedData): OnboardingSummary {
  const byTrainingStatus: Record<TrainingStatus, number> = {
    ready: 0,
    shadowing: 0,
    "needs-review": 0
  };

  for (const operator of seed.operators) {
    byTrainingStatus[operator.trainingStatus] += 1;
  }

  return {
    totalOperators: seed.operators.length,
    readyOperators: byTrainingStatus.ready,
    reviewOperators: seed.operators.filter((operator) => operator.trainingStatus !== "ready"),
    byTrainingStatus,
    desktopProfiles: Array.from(new Set(seed.operators.map((operator) => operator.desktopProfile))).sort()
  };
}
