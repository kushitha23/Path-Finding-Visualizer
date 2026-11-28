import {
  AlgorithmId,
  AlgorithmOptions,
  AlgorithmResult,
  AlgorithmStep,
  Coord,
  GridCellData,
} from '../types/pathfinding';
import { FifoQueue, MinHeap } from './dataStructures';

const CARDINAL_DIRS: ReadonlyArray<{ dr: number; dc: number; costMult: number }> = [
  { dr: -1, dc: 0, costMult: 1 }, // Up
  { dr: 0, dc: 1, costMult: 1 },  // Right
  { dr: 1, dc: 0, costMult: 1 },  // Down
  { dr: 0, dc: -1, costMult: 1 }, // Left
];

const DIAGONAL_DIRS: ReadonlyArray<{ dr: number; dc: number; costMult: number }> = [
  { dr: -1, dc: 0, costMult: 1 },
  { dr: -1, dc: 1, costMult: Math.SQRT2 },
  { dr: 0, dc: 1, costMult: 1 },
  { dr: 1, dc: 1, costMult: Math.SQRT2 },
  { dr: 1, dc: 0, costMult: 1 },
  { dr: 1, dc: -1, costMult: Math.SQRT2 },
  { dr: 0, dc: -1, costMult: 1 },
  { dr: -1, dc: -1, costMult: Math.SQRT2 },
];

export function coordKey(c: Coord): string {
  return `${c.row},${c.col}`;
}

export function coordsEqual(a: Coord, b: Coord): boolean {
  return a.row === b.row && a.col === b.col;
}

function heuristic(a: Coord, b: Coord, allowDiagonal: boolean): number {
  const dx = Math.abs(a.col - b.col);
  const dy = Math.abs(a.row - b.row);
  if (!allowDiagonal) {
    return dx + dy; // Manhattan distance
  }
  // Octile distance for 8-way grids
  const minD = Math.min(dx, dy);
  const maxD = Math.max(dx, dy);
  return maxD - minD + Math.SQRT2 * minD;
}

function getNeighbors(
  grid: GridCellData[][],
  pos: Coord,
  allowDiagonal: boolean
): Array<{ coord: Coord; stepCostMultiplier: number }> {
  const rows = grid.length;
  const cols = grid[0].length;
  const dirs = allowDiagonal ? DIAGONAL_DIRS : CARDINAL_DIRS;
  const result: Array<{ coord: Coord; stepCostMultiplier: number }> = [];

  for (const { dr, dc, costMult } of dirs) {
    const nr = pos.row + dr;
    const nc = pos.col + dc;
    if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
    if (grid[nr][nc].isWall) continue;

    // Prevent diagonal corner-cutting through two adjacent walls
    if (allowDiagonal && dr !== 0 && dc !== 0) {
      if (grid[pos.row + dr][pos.col].isWall || grid[pos.row][pos.col + dc].isWall) {
        continue;
      }
    }

    result.push({ coord: { row: nr, col: nc }, stepCostMultiplier: costMult });
  }
  return result;
}

function reconstructPath(
  parentMap: Map<string, Coord | null>,
  endCoord: Coord
): Coord[] {
  const path: Coord[] = [];
  let curr: Coord | null | undefined = endCoord;
  while (curr) {
    path.push(curr);
    curr = parentMap.get(coordKey(curr)) ?? null;
  }
  path.reverse();
  return path;
}

function computePathCost(
  grid: GridCellData[][],
  path: Coord[],
  useWeights: boolean
): number {
  if (path.length <= 1) return 0;
  let total = 0;
  for (let i = 1; i < path.length; i++) {
    const prev = path[i - 1];
    const curr = path[i];
    const isDiag = prev.row !== curr.row && prev.col !== curr.col;
    const baseWeight = useWeights ? grid[curr.row][curr.col].weight : 1;
    total += baseWeight * (isDiag ? Math.SQRT2 : 1);
  }
  return Math.round(total * 100) / 100;
}

function checkGridHasWeights(grid: GridCellData[][]): boolean {
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (!grid[r][c].isWall && grid[r][c].weight > 1) return true;
    }
  }
  return false;
}

export function executePathfinding(
  algorithmId: AlgorithmId,
  grid: GridCellData[][],
  start: Coord,
  target: Coord,
  options: AlgorithmOptions = { allowDiagonal: false }
): AlgorithmResult {
  const hasWeightsInGrid = checkGridHasWeights(grid);
  const startTime = performance.now();

  const startKey = coordKey(start);
  const targetKey = coordKey(target);

  let steps: AlgorithmStep[] = [];
  let path: Coord[] = [];
  let found = false;
  let visitedCount = 0;

  if (coordsEqual(start, target)) {
    const elapsed = performance.now() - startTime;
    return {
      algorithmId,
      steps: [],
      path: [start],
      visitedCount: 1,
      pathLength: 0,
      pathCost: 0,
      executionTimeMs: elapsed,
      found: true,
      adjacent: true,
      shortestGuaranteed:
        algorithmId === 'bfs' ||
        algorithmId === 'dijkstra' ||
        algorithmId === 'astar' ||
        algorithmId === 'bidirectional',
      weightedShortestGuaranteed:
        algorithmId === 'dijkstra' || algorithmId === 'astar',
      hasWeightsInGrid,
    };
  }

  switch (algorithmId) {
    case 'bfs': {
      const queue = new FifoQueue<Coord>();
      const visited = new Set<string>([startKey]);
      const parent = new Map<string, Coord | null>([[startKey, null]]);
      queue.enqueue(start);

      while (!queue.isEmpty()) {
        const curr = queue.dequeue()!;
        const cKey = coordKey(curr);
        visitedCount += 1;

        const newlyFrontier: Coord[] = [];
        if (cKey === targetKey) {
          found = true;
          steps.push({
            index: steps.length + 1,
            current: curr,
            side: 'forward',
            newlyFrontier: [],
            frontierSize: queue.size,
            visitedCount,
            message: `Reached destination (${curr.row}, ${curr.col}) via FIFO Queue.`,
          });
          path = reconstructPath(parent, target);
          break;
        }

        for (const { coord: next } of getNeighbors(grid, curr, options.allowDiagonal)) {
          const nKey = coordKey(next);
          if (!visited.has(nKey)) {
            visited.add(nKey);
            parent.set(nKey, curr);
            queue.enqueue(next);
            newlyFrontier.push(next);
          }
        }

        steps.push({
          index: steps.length + 1,
          current: curr,
          side: 'forward',
          newlyFrontier,
          frontierSize: queue.size,
          visitedCount,
          message: `Dequeued (${curr.row}, ${curr.col}) · Enqueued ${newlyFrontier.length} unvisited neighbor${newlyFrontier.length === 1 ? '' : 's'}.`,
        });
      }
      break;
    }

    case 'dfs': {
      const stack: Coord[] = [start];
      const visited = new Set<string>();
      const parent = new Map<string, Coord | null>([[startKey, null]]);

      while (stack.length > 0) {
        const curr = stack.pop()!;
        const cKey = coordKey(curr);
        if (visited.has(cKey)) continue;

        visited.add(cKey);
        visitedCount += 1;

        if (cKey === targetKey) {
          found = true;
          steps.push({
            index: steps.length + 1,
            current: curr,
            side: 'forward',
            newlyFrontier: [],
            frontierSize: stack.length,
            visitedCount,
            message: `Reached destination (${curr.row}, ${curr.col}) via LIFO Stack.`,
          });
          path = reconstructPath(parent, target);
          break;
        }

        // Push in reverse order so Up/Right/Down/Left pops first cleanly
        const neighbors = getNeighbors(grid, curr, options.allowDiagonal);
        const newlyFrontier: Coord[] = [];
        for (let i = neighbors.length - 1; i >= 0; i--) {
          const next = neighbors[i].coord;
          const nKey = coordKey(next);
          if (!visited.has(nKey)) {
            if (!parent.has(nKey)) {
              parent.set(nKey, curr);
            } else {
              // Update parent to reflect actual DFS discovery branch
              parent.set(nKey, curr);
            }
            stack.push(next);
            newlyFrontier.push(next);
          }
        }

        steps.push({
          index: steps.length + 1,
          current: curr,
          side: 'forward',
          newlyFrontier,
          frontierSize: stack.length,
          visitedCount,
          message: `Popped (${curr.row}, ${curr.col}) from Stack · Pushed ${newlyFrontier.length} branch neighbor${newlyFrontier.length === 1 ? '' : 's'}.`,
        });
      }
      break;
    }

    case 'dijkstra': {
      interface DNode {
        coord: Coord;
        g: number;
      }
      const pq = new MinHeap<DNode>((a, b) => a.g - b.g);
      const dist = new Map<string, number>([[startKey, 0]]);
      const visited = new Set<string>();
      const parent = new Map<string, Coord | null>([[startKey, null]]);
      pq.push({ coord: start, g: 0 });

      while (!pq.isEmpty()) {
        const { coord: curr, g } = pq.pop()!;
        const cKey = coordKey(curr);
        if (visited.has(cKey)) continue;

        visited.add(cKey);
        visitedCount += 1;

        if (cKey === targetKey) {
          found = true;
          steps.push({
            index: steps.length + 1,
            current: curr,
            side: 'forward',
            newlyFrontier: [],
            score: { g: Math.round(g * 100) / 100, h: 0, f: Math.round(g * 100) / 100 },
            frontierSize: pq.size,
            visitedCount,
            message: `Reached destination (${curr.row}, ${curr.col}) with minimum cost g=${Math.round(g * 100) / 100}.`,
          });
          path = reconstructPath(parent, target);
          break;
        }

        const newlyFrontier: Coord[] = [];
        const scores: Record<string, { g: number; h: number; f: number }> = {};

        for (const { coord: next, stepCostMultiplier } of getNeighbors(grid, curr, options.allowDiagonal)) {
          const nKey = coordKey(next);
          if (visited.has(nKey)) continue;
          const edgeCost = grid[next.row][next.col].weight * stepCostMultiplier;
          const nextG = g + edgeCost;
          const prevBest = dist.get(nKey);
          if (prevBest === undefined || nextG < prevBest) {
            dist.set(nKey, nextG);
            parent.set(nKey, curr);
            pq.push({ coord: next, g: nextG });
            newlyFrontier.push(next);
            const roundedG = Math.round(nextG * 100) / 100;
            scores[nKey] = { g: roundedG, h: 0, f: roundedG };
          }
        }

        const roundedCurrG = Math.round(g * 100) / 100;
        steps.push({
          index: steps.length + 1,
          current: curr,
          side: 'forward',
          newlyFrontier,
          newlyFrontierScores: scores,
          score: { g: roundedCurrG, h: 0, f: roundedCurrG },
          frontierSize: pq.size,
          visitedCount,
          message: `Popped (${curr.row}, ${curr.col}) with g=${roundedCurrG} · Relaxed ${newlyFrontier.length} edge${newlyFrontier.length === 1 ? '' : 's'}.`,
        });
      }
      break;
    }

    case 'astar': {
      interface ANode {
        coord: Coord;
        g: number;
        h: number;
        f: number;
      }
      const pq = new MinHeap<ANode>((a, b) => {
        if (Math.abs(a.f - b.f) > 1e-6) return a.f - b.f;
        return a.h - b.h; // Tie-break toward lower h
      });
      const gScore = new Map<string, number>([[startKey, 0]]);
      const visited = new Set<string>();
      const parent = new Map<string, Coord | null>([[startKey, null]]);
      const startH = heuristic(start, target, options.allowDiagonal);
      pq.push({ coord: start, g: 0, h: startH, f: startH });

      while (!pq.isEmpty()) {
        const { coord: curr, g, h, f } = pq.pop()!;
        const cKey = coordKey(curr);
        if (visited.has(cKey)) continue;

        visited.add(cKey);
        visitedCount += 1;

        const rG = Math.round(g * 100) / 100;
        const rH = Math.round(h * 100) / 100;
        const rF = Math.round(f * 100) / 100;

        if (cKey === targetKey) {
          found = true;
          steps.push({
            index: steps.length + 1,
            current: curr,
            side: 'forward',
            newlyFrontier: [],
            score: { g: rG, h: rH, f: rF },
            frontierSize: pq.size,
            visitedCount,
            message: `Reached destination (${curr.row}, ${curr.col}) with optimal cost g=${rG}.`,
          });
          path = reconstructPath(parent, target);
          break;
        }

        const newlyFrontier: Coord[] = [];
        const scores: Record<string, { g: number; h: number; f: number }> = {};

        for (const { coord: next, stepCostMultiplier } of getNeighbors(grid, curr, options.allowDiagonal)) {
          const nKey = coordKey(next);
          if (visited.has(nKey)) continue;
          const edgeCost = grid[next.row][next.col].weight * stepCostMultiplier;
          const tentativeG = g + edgeCost;
          const prevG = gScore.get(nKey);
          if (prevG === undefined || tentativeG < prevG) {
            const nextH = heuristic(next, target, options.allowDiagonal);
            const nextF = tentativeG + nextH;
            gScore.set(nKey, tentativeG);
            parent.set(nKey, curr);
            pq.push({ coord: next, g: tentativeG, h: nextH, f: nextF });
            newlyFrontier.push(next);
            scores[nKey] = {
              g: Math.round(tentativeG * 100) / 100,
              h: Math.round(nextH * 100) / 100,
              f: Math.round(nextF * 100) / 100,
            };
          }
        }

        steps.push({
          index: steps.length + 1,
          current: curr,
          side: 'forward',
          newlyFrontier,
          newlyFrontierScores: scores,
          score: { g: rG, h: rH, f: rF },
          frontierSize: pq.size,
          visitedCount,
          message: `Popped (${curr.row}, ${curr.col}) with f=${rF} (g=${rG}, h=${rH}) · Updated ${newlyFrontier.length} neighbor${newlyFrontier.length === 1 ? '' : 's'}.`,
        });
      }
      break;
    }

    case 'greedy': {
      interface GNode {
        coord: Coord;
        g: number;
        h: number;
      }
      const pq = new MinHeap<GNode>((a, b) => a.h - b.h);
      const visited = new Set<string>();
      const parent = new Map<string, Coord | null>([[startKey, null]]);
      const enqueued = new Set<string>([startKey]);
      const startH = heuristic(start, target, options.allowDiagonal);
      pq.push({ coord: start, g: 0, h: startH });

      while (!pq.isEmpty()) {
        const { coord: curr, g, h } = pq.pop()!;
        const cKey = coordKey(curr);
        if (visited.has(cKey)) continue;

        visited.add(cKey);
        visitedCount += 1;

        const rG = Math.round(g * 100) / 100;
        const rH = Math.round(h * 100) / 100;

        if (cKey === targetKey) {
          found = true;
          steps.push({
            index: steps.length + 1,
            current: curr,
            side: 'forward',
            newlyFrontier: [],
            score: { g: rG, h: rH, f: rH },
            frontierSize: pq.size,
            visitedCount,
            message: `Reached destination (${curr.row}, ${curr.col}) using heuristic h=${rH}.`,
          });
          path = reconstructPath(parent, target);
          break;
        }

        const newlyFrontier: Coord[] = [];
        const scores: Record<string, { g: number; h: number; f: number }> = {};

        for (const { coord: next, stepCostMultiplier } of getNeighbors(grid, curr, options.allowDiagonal)) {
          const nKey = coordKey(next);
          if (!visited.has(nKey) && !enqueued.has(nKey)) {
            enqueued.add(nKey);
            parent.set(nKey, curr);
            const nextH = heuristic(next, target, options.allowDiagonal);
            const nextG = g + grid[next.row][next.col].weight * stepCostMultiplier;
            pq.push({ coord: next, g: nextG, h: nextH });
            newlyFrontier.push(next);
            const rNextH = Math.round(nextH * 100) / 100;
            scores[nKey] = {
              g: Math.round(nextG * 100) / 100,
              h: rNextH,
              f: rNextH,
            };
          }
        }

        steps.push({
          index: steps.length + 1,
          current: curr,
          side: 'forward',
          newlyFrontier,
          newlyFrontierScores: scores,
          score: { g: rG, h: rH, f: rH },
          frontierSize: pq.size,
          visitedCount,
          message: `Popped (${curr.row}, ${curr.col}) with lowest heuristic h=${rH} · Queued ${newlyFrontier.length} neighbor${newlyFrontier.length === 1 ? '' : 's'}.`,
        });
      }
      break;
    }

    case 'bidirectional': {
      const qForward = new FifoQueue<Coord>();
      const qBackward = new FifoQueue<Coord>();

      const visitedF = new Set<string>([startKey]);
      const visitedB = new Set<string>([targetKey]);

      const parentF = new Map<string, Coord | null>([[startKey, null]]);
      const parentB = new Map<string, Coord | null>([[targetKey, null]]);

      qForward.enqueue(start);
      qBackward.enqueue(target);

      const buildBidirectionalPath = (meetCoord: Coord): Coord[] => {
        const leftHalf = reconstructPath(parentF, meetCoord);
        const rightHalf: Coord[] = [];
        let curr: Coord | null | undefined = parentB.get(coordKey(meetCoord)) ?? null;
        while (curr) {
          rightHalf.push(curr);
          curr = parentB.get(coordKey(curr)) ?? null;
        }
        return [...leftHalf, ...rightHalf];
      };

      let turn: 'forward' | 'backward' = 'forward';

      while (!qForward.isEmpty() && !qBackward.isEmpty()) {
        if (turn === 'forward') {
          const curr = qForward.dequeue()!;
          const cKey = coordKey(curr);
          visitedCount += 1;

          if (visitedB.has(cKey)) {
            found = true;
            steps.push({
              index: steps.length + 1,
              current: curr,
              side: 'forward',
              newlyFrontier: [],
              frontierSize: qForward.size + qBackward.size,
              visitedCount,
              isIntersection: true,
              message: `Frontiers collided at (${curr.row}, ${curr.col})! Joining start and target halves.`,
            });
            path = buildBidirectionalPath(curr);
            break;
          }

          const newlyFrontier: Coord[] = [];
          let meetNode: Coord | null = null;

          for (const { coord: next } of getNeighbors(grid, curr, options.allowDiagonal)) {
            const nKey = coordKey(next);
            if (!visitedF.has(nKey)) {
              visitedF.add(nKey);
              parentF.set(nKey, curr);
              qForward.enqueue(next);
              newlyFrontier.push(next);
              if (visitedB.has(nKey)) {
                meetNode = next;
                break;
              }
            }
          }

          steps.push({
            index: steps.length + 1,
            current: curr,
            side: 'forward',
            newlyFrontier,
            frontierSize: qForward.size + qBackward.size,
            visitedCount,
            isIntersection: Boolean(meetNode),
            message: meetNode
              ? `Forward frontier met Backward frontier at (${meetNode.row}, ${meetNode.col})!`
              : `Forward search expanded (${curr.row}, ${curr.col}) · Enqueued ${newlyFrontier.length} node${newlyFrontier.length === 1 ? '' : 's'}.`,
          });

          if (meetNode) {
            found = true;
            path = buildBidirectionalPath(meetNode);
            break;
          }
          turn = 'backward';
        } else {
          const curr = qBackward.dequeue()!;
          const cKey = coordKey(curr);
          visitedCount += 1;

          if (visitedF.has(cKey)) {
            found = true;
            steps.push({
              index: steps.length + 1,
              current: curr,
              side: 'backward',
              newlyFrontier: [],
              frontierSize: qForward.size + qBackward.size,
              visitedCount,
              isIntersection: true,
              message: `Frontiers collided at (${curr.row}, ${curr.col})! Joining start and target halves.`,
            });
            path = buildBidirectionalPath(curr);
            break;
          }

          const newlyFrontier: Coord[] = [];
          let meetNode: Coord | null = null;

          for (const { coord: next } of getNeighbors(grid, curr, options.allowDiagonal)) {
            const nKey = coordKey(next);
            if (!visitedB.has(nKey)) {
              visitedB.add(nKey);
              parentB.set(nKey, curr);
              qBackward.enqueue(next);
              newlyFrontier.push(next);
              if (visitedF.has(nKey)) {
                meetNode = next;
                break;
              }
            }
          }

          steps.push({
            index: steps.length + 1,
            current: curr,
            side: 'backward',
            newlyFrontier,
            frontierSize: qForward.size + qBackward.size,
            visitedCount,
            isIntersection: Boolean(meetNode),
            message: meetNode
              ? `Backward frontier met Forward frontier at (${meetNode.row}, ${meetNode.col})!`
              : `Backward search expanded (${curr.row}, ${curr.col}) · Enqueued ${newlyFrontier.length} node${newlyFrontier.length === 1 ? '' : 's'}.`,
          });

          if (meetNode) {
            found = true;
            path = buildBidirectionalPath(meetNode);
            break;
          }
          turn = 'forward';
        }
      }
      break;
    }
  }

  const executionTimeMs = Math.round((performance.now() - startTime) * 1000) / 1000;
  const pathLength = found ? Math.max(0, path.length - 1) : 0;
  const isWeightedAlgo = algorithmId === 'dijkstra' || algorithmId === 'astar';
  const pathCost = found ? computePathCost(grid, path, true) : 0;
  const adjacent =
    Math.abs(start.row - target.row) <= 1 &&
    Math.abs(start.col - target.col) <= 1 &&
    (options.allowDiagonal || Math.abs(start.row - target.row) + Math.abs(start.col - target.col) === 1);

  return {
    algorithmId,
    steps,
    path,
    visitedCount,
    pathLength,
    pathCost,
    executionTimeMs,
    found,
    adjacent,
    shortestGuaranteed:
      algorithmId === 'dijkstra' ||
      algorithmId === 'astar' ||
      ((algorithmId === 'bfs' || algorithmId === 'bidirectional') && !hasWeightsInGrid),
    weightedShortestGuaranteed: isWeightedAlgo,
    hasWeightsInGrid,
  };
}
