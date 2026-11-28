import { AlgorithmResult, CellVisualState } from '../types/pathfinding';
import { coordKey } from './pathfinding';

export interface DerivedVisualFrame {
  cellStates: Map<string, CellVisualState>;
  currentStepIndex: number;
  totalExplorationSteps: number;
  totalFrames: number;
  visitedCount: number;
  frontierCount: number;
  activeMessage: string;
  activeCoords: { row: number; col: number } | null;
  activeScore?: { g: number; h: number; f: number };
  isPathRevealing: boolean;
  revealedPathLength: number;
}

/**
 * Deterministically derives the exact cell overlay states at any frame cursor
 * from 0 (idle) up to result.steps.length + result.path.length.
 */
export function deriveVisualFrame(
  result: AlgorithmResult | null,
  cursor: number
): DerivedVisualFrame {
  const cellStates = new Map<string, CellVisualState>();

  if (!result) {
    return {
      cellStates,
      currentStepIndex: 0,
      totalExplorationSteps: 0,
      totalFrames: 0,
      visitedCount: 0,
      frontierCount: 0,
      activeMessage: 'Ready to execute. Select an algorithm and press Start.',
      activeCoords: null,
      isPathRevealing: false,
      revealedPathLength: 0,
    };
  }

  const totalSteps = result.steps.length;
  const pathSteps = result.found ? result.path.length : 0;
  const totalFrames = totalSteps + pathSteps;
  const clampedCursor = Math.max(0, Math.min(cursor, totalFrames));
  const exploreCursor = Math.min(clampedCursor, totalSteps);
  const pathCursor = Math.max(0, clampedCursor - totalSteps);

  let activeMessage = 'Ready to execute. Press Start or Step Forward.';
  let activeCoords: { row: number; col: number } | null = null;
  let activeScore: { g: number; h: number; f: number } | undefined;
  let visitedCount = 0;
  let frontierCount = 0;

  for (let i = 0; i < exploreCursor; i++) {
    const step = result.steps[i];
    const cKey = coordKey(step.current);
    const isLastExplore = i === exploreCursor - 1 && pathCursor === 0;

    // Newly discovered frontier nodes
    for (const fCoord of step.newlyFrontier) {
      const fKey = coordKey(fCoord);
      const existing = cellStates.get(fKey);
      if (!existing || existing.status === 'unvisited') {
        cellStates.set(fKey, {
          status: step.side === 'backward' ? 'frontier-backward' : 'frontier',
          isCurrent: false,
          score: step.newlyFrontierScores?.[fKey],
        });
      }
    }

    // Current expanded node becomes visited
    const prevState = cellStates.get(cKey);
    cellStates.set(cKey, {
      status: step.isIntersection
        ? 'intersection'
        : step.side === 'backward'
        ? 'visited-backward'
        : 'visited',
      isCurrent: isLastExplore,
      visitOrder: step.index,
      score: step.score ?? prevState?.score,
    });

    if (i === exploreCursor - 1) {
      activeMessage = step.message;
      activeCoords = step.current;
      activeScore = step.score;
      visitedCount = step.visitedCount;
      frontierCount = step.frontierSize;
    }
  }

  // Overlay revealed path
  if (result.found && pathCursor > 0) {
    for (let p = 0; p < pathCursor; p++) {
      const pCoord = result.path[p];
      const pKey = coordKey(pCoord);
      const existing = cellStates.get(pKey);
      cellStates.set(pKey, {
        status: 'path',
        isCurrent: p === pathCursor - 1 && clampedCursor < totalFrames,
        visitOrder: existing?.visitOrder,
        score: existing?.score,
      });
    }

    if (pathCursor >= pathSteps) {
      activeMessage = result.adjacent
        ? `Path complete: Start and Destination are adjacent (1 step, cost ${result.pathCost}).`
        : `Shortest/discovered path complete: ${result.pathLength} steps (total cost ${result.pathCost}).`;
    } else {
      activeMessage = `Tracing discovered path: step ${pathCursor} of ${pathSteps}.`;
    }
  } else if (exploreCursor >= totalSteps && !result.found && totalSteps > 0) {
    activeMessage = 'Destination unreachable: all reachable nodes exhausted with no valid path.';
  } else if (exploreCursor >= totalSteps && !result.found && totalSteps === 0) {
    activeMessage = 'Start or Destination is completely enclosed. No path exists.';
  }

  return {
    cellStates,
    currentStepIndex: exploreCursor,
    totalExplorationSteps: totalSteps,
    totalFrames,
    visitedCount,
    frontierCount,
    activeMessage,
    activeCoords,
    activeScore,
    isPathRevealing: pathCursor > 0,
    revealedPathLength: pathCursor,
  };
}
