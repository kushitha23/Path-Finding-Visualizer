import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Mountain,
  Package,
  Play,
  RotateCcw,
  ShieldAlert,
  Truck,
} from 'lucide-react';
import { ALGORITHM_CATALOG, ALGORITHM_ORDER } from '../algorithms/algorithmCatalog';
import { createEmptyGrid } from '../algorithms/mazes';
import { executePathfinding } from '../algorithms/pathfinding';
import { deriveVisualFrame } from '../algorithms/visualizerState';
import { GridBoard } from '../components/GridBoard';
import { AlgorithmId, Coord, GridCellData } from '../types/pathfinding';

interface ScenariosPageProps {
  onLoadScenarioInVisualizer: (
    grid: GridCellData[][],
    start: Coord,
    target: Coord,
    recommendedAlgo: AlgorithmId
  ) => void;
}

interface ScenarioDefinition {
  id: string;
  title: string;
  kidSubtitle: string;
  story: string;
  lesson: string;
  recommendedAlgo: AlgorithmId;
  rows: number;
  cols: number;
  start: Coord;
  target: Coord;
  icon: React.ReactNode;
  buildGrid: () => GridCellData[][];
}

const SCENARIOS: ScenarioDefinition[] = [
  {
    id: 'delivery-van',
    title: 'City Delivery Van',
    kidSubtitle: 'Avoid Busy Traffic Jams',
    story:
      'A delivery van needs to carry a package from the Bakery (Start) to the Toy Shop (Goal). Dark blocks are tall buildings, and striped 5× tiles are slow traffic jams!',
    lesson:
      'Try BFS first, then switch to A* or Dijkstra to watch the van take the clear side streets instead of sitting in 5× traffic.',
    recommendedAlgo: 'astar',
    rows: 13,
    cols: 23,
    start: { row: 6, col: 2 },
    target: { row: 6, col: 20 },
    icon: <Truck className="w-4 h-4 text-amber-700" />,
    buildGrid: () => {
      const g = createEmptyGrid(13, 23);
      // City blocks (walls)
      for (const c of [6, 11, 16]) {
        for (let r = 1; r <= 4; r++) g[r][c].isWall = true;
        for (let r = 8; r <= 11; r++) g[r][c].isWall = true;
      }
      // Heavy traffic along the straight center highway
      for (let r = 5; r <= 7; r++) {
        for (let c = 5; c <= 17; c++) {
          g[r][c].weight = 5;
        }
      }
      return g;
    },
  },
  {
    id: 'warehouse-robot',
    title: 'Warehouse Helper Robot',
    kidSubtitle: 'Weave Between Tall Shelves',
    story:
      'Inside a huge toy warehouse, a little robot rolls down narrow aisles between tall shelves to pick up a red box.',
    lesson:
      'A* and Bidirectional BFS find the exact right aisle quickly without wasting time checking empty aisles behind the robot.',
    recommendedAlgo: 'bidirectional',
    rows: 13,
    cols: 23,
    start: { row: 10, col: 2 },
    target: { row: 2, col: 20 },
    icon: <Package className="w-4 h-4 text-emerald-700" />,
    buildGrid: () => {
      const g = createEmptyGrid(13, 23);
      // Warehouse shelving rows with cross-aisles
      for (const r of [3, 6, 9]) {
        for (let c = 3; c <= 19; c++) {
          if (c !== 7 && c !== 15) {
            g[r][c].isWall = true;
          }
        }
      }
      g[4][11].isWall = true;
      g[5][11].isWall = true;
      g[7][4].isWall = true;
      g[8][4].isWall = true;
      return g;
    },
  },
  {
    id: 'muddy-hike',
    title: 'Mountain Trail Hiker',
    kidSubtitle: 'Save Energy Around Deep Mud',
    story:
      'A hiker wants to reach the Mountain Cabin. Stepping on dry grass costs 1 energy point, while slogging through muddy puddles costs 5 energy points!',
    lesson:
      'Compare Dijkstra (Careful Backpacker) against BFS (Pond Ripple) to see why counting energy beats counting only steps.',
    recommendedAlgo: 'dijkstra',
    rows: 13,
    cols: 23,
    start: { row: 6, col: 2 },
    target: { row: 6, col: 20 },
    icon: <Mountain className="w-4 h-4 text-orange-700" />,
    buildGrid: () => {
      const g = createEmptyGrid(13, 23);
      // Boulders
      for (let r = 0; r <= 3; r++) g[r][11].isWall = true;
      for (let r = 9; r <= 12; r++) g[r][11].isWall = true;
      // Big muddy valley in the center
      for (let r = 3; r <= 9; r++) {
        for (let c = 7; c <= 15; c++) {
          if (!g[r][c].isWall) g[r][c].weight = 5;
        }
      }
      return g;
    },
  },
  {
    id: 'canyon-trap',
    title: 'The Tricky Canyon',
    kidSubtitle: 'Escape the U-Shaped Pocket',
    story:
      'A giant curved canyon wall sits right between our explorer and the treasure. Sprinting blindly forward leads straight into a dead-end pocket!',
    lesson:
      'Run Greedy BFS here, then run A* Search—you will see Greedy get lured inside the canyon before turning back!',
    recommendedAlgo: 'astar',
    rows: 13,
    cols: 23,
    start: { row: 6, col: 3 },
    target: { row: 6, col: 19 },
    icon: <Building2 className="w-4 h-4 text-amber-800" />,
    buildGrid: () => {
      const g = createEmptyGrid(13, 23);
      for (let r = 2; r <= 10; r++) g[r][13].isWall = true;
      for (let c = 7; c <= 13; c++) {
        g[2][c].isWall = true;
        g[10][c].isWall = true;
      }
      return g;
    },
  },
  {
    id: 'locked-vault',
    title: 'The Locked Vault',
    kidSubtitle: 'What Happens When There Is No Way?',
    story:
      'The treasure is locked inside a solid stone vault with zero doors! Smart computer programs must notice when a destination cannot be reached and stop safely.',
    lesson:
      'Watch any explorer check all reachable tiles outside the vault and clearly report that no path exists without freezing.',
    recommendedAlgo: 'bfs',
    rows: 13,
    cols: 23,
    start: { row: 6, col: 3 },
    target: { row: 6, col: 18 },
    icon: <ShieldAlert className="w-4 h-4 text-rose-700" />,
    buildGrid: () => {
      const g = createEmptyGrid(13, 23);
      for (let r = 3; r <= 9; r++) {
        g[r][15].isWall = true;
        g[r][21].isWall = true;
      }
      for (let c = 15; c <= 21; c++) {
        g[3][c].isWall = true;
        g[9][c].isWall = true;
      }
      return g;
    },
  },
];

export const ScenariosPage: React.FC<ScenariosPageProps> = ({
  onLoadScenarioInVisualizer,
}) => {
  const [activeId, setActiveId] = useState<string>(SCENARIOS[0].id);
  const activeScenario = useMemo(
    () => SCENARIOS.find((s) => s.id === activeId) ?? SCENARIOS[0],
    [activeId]
  );

  const [testAlgo, setTestAlgo] = useState<AlgorithmId>(activeScenario.recommendedAlgo);
  const scenarioGrid = useMemo(() => activeScenario.buildGrid(), [activeScenario]);

  const result = useMemo(
    () =>
      executePathfinding(testAlgo, scenarioGrid, activeScenario.start, activeScenario.target, {
        allowDiagonal: false,
      }),
    [activeScenario.start, activeScenario.target, scenarioGrid, testAlgo]
  );

  const totalFrames = result.steps.length + (result.found ? result.path.length : 0);
  const [cursor, setCursor] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    setTestAlgo(activeScenario.recommendedAlgo);
    setCursor(0);
    setPlaying(true);
  }, [activeScenario]);

  useEffect(() => {
    setCursor(0);
    setPlaying(true);
  }, [testAlgo]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setCursor((prev) => {
        if (prev >= totalFrames) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 28);
    return () => window.clearInterval(id);
  }, [playing, totalFrames]);

  const frame = useMemo(() => deriveVisualFrame(result, cursor), [cursor, result]);

  const handleOpenInVisualizer = () => {
    onLoadScenarioInVisualizer(
      activeScenario.buildGrid(),
      activeScenario.start,
      activeScenario.target,
      testAlgo
    );
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
            Real-World Scenarios
          </h1>
          <p className="text-sm sm:text-base text-stone-600">
            Pick an everyday mission below, switch between explorers to see how each handles the
            situation, or send any mission to the full Visualizer to customize it.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenInVisualizer}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          Open Mission in Visualizer
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Mission Selector Cards */}
        <div className="lg:col-span-4 space-y-2.5">
          {SCENARIOS.map((sc) => {
            const active = sc.id === activeId;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => setActiveId(sc.id)}
                className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                  active
                    ? 'bg-white border-amber-400 shadow-xs'
                    : 'bg-white/75 border-amber-200/70 hover:bg-white hover:border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-display text-sm font-bold text-stone-900">
                    {sc.icon}
                    <span>{sc.title}</span>
                  </div>
                  <span className="text-[11px] font-medium text-amber-800">
                    {ALGORITHM_CATALOG[sc.recommendedAlgo].shortName}
                  </span>
                </div>
                <p className="text-xs text-stone-600">{sc.kidSubtitle}</p>
              </button>
            );
          })}
        </div>

        {/* Right: Mission Stage & Live Explorer Switcher */}
        <div className="lg:col-span-8 bg-white border border-amber-200/80 rounded-xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-amber-100 pb-4">
            <div className="space-y-1.5">
              <h2 className="font-display text-xl font-bold text-stone-900">
                {activeScenario.title}
              </h2>
              <p className="text-sm text-stone-700 leading-relaxed">{activeScenario.story}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (cursor >= totalFrames) {
                    setCursor(0);
                    setPlaying(true);
                  } else {
                    setPlaying((p) => !p);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                {playing ? 'Running' : cursor >= totalFrames ? 'Replay' : 'Play'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCursor(0);
                  setPlaying(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-medium text-stone-700 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 rounded-lg transition-colors cursor-pointer"
                title="Replay mission"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Explorer Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-amber-50 border border-amber-200/70 rounded-lg">
              {ALGORITHM_ORDER.map((id) => {
                const active = id === testAlgo;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setTestAlgo(id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white text-amber-900 font-semibold shadow-xs'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {ALGORITHM_CATALOG[id].shortName}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-stone-700">
              <span>Checked: {frame.visitedCount}</span>
              <span>
                Steps: {cursor >= totalFrames ? (result.found ? result.pathLength : 'None') : '—'}
              </span>
              <span>
                Cost: {cursor >= totalFrames ? (result.found ? result.pathCost : '—') : '—'}
              </span>
            </div>
          </div>

          <GridBoard
            grid={scenarioGrid}
            start={activeScenario.start}
            target={activeScenario.target}
            drawTool="wall"
            cellStates={frame.cellStates}
            showOrderNumbers={false}
            isInteractiveLocked={true}
            onCellPaint={() => {}}
            onMoveStart={() => {}}
            onMoveTarget={() => {}}
          />

          <div className="bg-amber-50/75 border border-amber-200/80 rounded-lg px-4 py-3 text-xs sm:text-sm text-stone-800">
            <strong className="text-amber-900">What to notice:</strong> {activeScenario.lesson}
          </div>
        </div>
      </div>
    </div>
  );
};
