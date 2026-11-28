export type AlgorithmId =
  | 'bfs'
  | 'dfs'
  | 'dijkstra'
  | 'astar'
  | 'greedy'
  | 'bidirectional';

export type MazeId =
  | 'recursive-division'
  | 'prims'
  | 'random-walls'
  | 'weighted-terrain'
  | 'concave-trap';

export type DrawTool = 'wall' | 'weight' | 'erase' | 'start' | 'target';

export type ExecutionStatus =
  | 'idle'
  | 'running'
  | 'paused'
  | 'completed'
  | 'unreachable';

export interface Coord {
  row: number;
  col: number;
}

export interface GridCellData {
  row: number;
  col: number;
  isWall: boolean;
  weight: number; // 1 for normal, 5 for weighted terrain
}

export interface GridPreset {
  id: 'compact' | 'standard' | 'dense';
  label: string;
  rows: number;
  cols: number;
}

export interface AlgorithmOptions {
  allowDiagonal: boolean;
  weightCost?: number;
}

export interface NodeScore {
  g: number;
  h: number;
  f: number;
}

export interface AlgorithmStep {
  index: number;
  current: Coord;
  side: 'forward' | 'backward';
  newlyFrontier: Coord[];
  newlyFrontierScores?: Record<string, NodeScore>;
  score?: NodeScore;
  frontierSize: number;
  visitedCount: number;
  isIntersection?: boolean;
  message: string;
}

export interface AlgorithmResult {
  algorithmId: AlgorithmId;
  steps: AlgorithmStep[];
  path: Coord[];
  visitedCount: number;
  pathLength: number;
  pathCost: number;
  executionTimeMs: number;
  found: boolean;
  adjacent: boolean;
  shortestGuaranteed: boolean;
  weightedShortestGuaranteed: boolean;
  hasWeightsInGrid: boolean;
}

export type PageId =
  | 'home'
  | 'visualizer'
  | 'algorithms'
  | 'compare'
  | 'mazes'
  | 'scenarios'
  | 'about';

export interface AlgorithmInfo {
  id: AlgorithmId;
  name: string;
  shortName: string;
  kidTitle: string;
  kidAnalogy: string;
  kidSteps: string[];
  category: 'Uninformed' | 'Informed (Heuristic)' | 'Bidirectional';
  dataStructure: string;
  weightedSupport: string;
  shortestPathGuarantee: boolean;
  timeComplexity: string;
  spaceComplexity: string;
  workingPrinciple: string;
  advantages: string[];
  limitations: string[];
  applications: string[];
}

export interface CellVisualState {
  status: 'unvisited' | 'frontier' | 'visited' | 'visited-backward' | 'frontier-backward' | 'intersection' | 'path';
  isCurrent: boolean;
  visitOrder?: number;
  score?: NodeScore;
}
