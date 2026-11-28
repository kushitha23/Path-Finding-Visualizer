import React, { useMemo, useState } from 'react';
import { ArrowRight, GitCompare, Trash2, Wand2 } from 'lucide-react';
import { createEmptyGrid, generateMazeGrid } from '../algorithms/mazes';
import { coordsEqual } from '../algorithms/pathfinding';
import { GridBoard } from '../components/GridBoard';
import { Coord, GridCellData, MazeId, PageId } from '../types/pathfinding';

interface MazeGeneratorPageProps {
  grid: GridCellData[][];
  setGrid: React.Dispatch<React.SetStateAction<GridCellData[][]>>;
  start: Coord;
  target: Coord;
  onNavigate: (page: PageId) => void;
}

interface MazeGuideEntry {
  id: MazeId;
  title: string;
  kidName: string;
  howItWorks: string;
  greatFor: string;
}

const MAZE_GUIDES: MazeGuideEntry[] = [
  {
    id: 'recursive-division',
    title: 'Recursive Division',
    kidName: 'The Room Splitter',
    howItWorks:
      'Starts with an empty big room, builds a wall across the middle with one open doorway, then repeats the same trick inside the smaller rooms until cozy hallways appear!',
    greatFor: 'Testing how A* and BFS navigate clean hallways and doorways.',
  },
  {
    id: 'prims',
    title: "Randomized Prim's Algorithm",
    kidName: 'The Tunnel Carver',
    howItWorks:
      'Starts with solid stone everywhere, then carves out winding tunnels randomly like an ant farm. Every open tunnel connects without trapping you in isolated boxes.',
    greatFor: 'Seeing DFS snake through twisting tunnels vs Bidirectional BFS meeting halfway.',
  },
  {
    id: 'random-walls',
    title: 'Random Obstacle Scatter',
    kidName: 'The Boulder Field',
    howItWorks:
      'Rolls a virtual dice for every tile on the grid—if it lands below your chosen density percentage, a wall boulder drops right onto that square.',
    greatFor: 'Testing open-field obstacle avoidance and unreachable edge cases at high density.',
  },
  {
    id: 'weighted-terrain',
    title: 'Weighted Terrain (5× Mud)',
    kidName: 'The Muddy Meadow',
    howItWorks:
      'Mixes boulders with sticky muddy tiles that cost 5 energy points instead of 1. Unweighted algorithms walk straight into mud, while smart weighted ones detour around it!',
    greatFor: 'Watching Dijkstra and A* beat BFS and Greedy on total energy cost.',
  },
  {
    id: 'concave-trap',
    title: 'Concave U-Shape Trap',
    kidName: 'The Sneaky Pocket',
    howItWorks:
      'Builds a giant U-shaped wall facing the Start node. Explorers without memory of how far they walked get lured straight into the trap before realizing they must turn around!',
    greatFor: 'Showing why A* (uses g + h) outperforms Greedy Best-First (uses h only).',
  },
];

export const MazeGeneratorPage: React.FC<MazeGeneratorPageProps> = ({
  grid,
  setGrid,
  start,
  target,
  onNavigate,
}) => {
  const [selectedMaze, setSelectedMaze] = useState<MazeId>('recursive-division');
  const [scatterDensity, setScatterDensity] = useState(28);

  const activeGuide = useMemo(
    () => MAZE_GUIDES.find((m) => m.id === selectedMaze) ?? MAZE_GUIDES[0],
    [selectedMaze]
  );

  const stats = useMemo(() => {
    let walls = 0;
    let weights = 0;
    let open = 0;
    for (const row of grid) {
      for (const cell of row) {
        if (cell.isWall) walls += 1;
        else if (cell.weight > 1) weights += 1;
        else open += 1;
      }
    }
    return { walls, weights, open, total: grid.length * (grid[0]?.length ?? 0) };
  }, [grid]);

  const handleGenerate = (mazeId: MazeId = selectedMaze) => {
    setSelectedMaze(mazeId);
    const rows = grid.length;
    const cols = grid[0]?.length ?? 41;

    if (mazeId === 'random-walls') {
      const next = createEmptyGrid(rows, cols);
      const prob = scatterDensity / 100;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (coordsEqual({ row: r, col: c }, start) || coordsEqual({ row: r, col: c }, target)) {
            continue;
          }
          if (Math.random() < prob) {
            next[r][c].isWall = true;
          }
        }
      }
      setGrid(next);
      return;
    }

    setGrid(generateMazeGrid(mazeId, rows, cols, start, target));
  };

  const handleClear = () => {
    setGrid(createEmptyGrid(grid.length, grid[0]?.length ?? 41));
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
            Maze Generator Studio
          </h1>
          <p className="text-sm sm:text-base text-stone-600">
            Build mazes automatically using classic graph-carving algorithms, inspect how they are
            constructed, and send your maze directly to the Visualizer or Comparison Race.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('visualizer')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Solve in Visualizer
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('compare')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-stone-700 bg-white border border-amber-300/80 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <GitCompare className="w-4 h-4" />
            Race Explorers
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 bg-white border border-amber-200/80 rounded-xl p-5 space-y-6">
          <div className="space-y-3">
            <h2 className="font-display text-base font-bold text-stone-900">
              Choose a Maze Builder
            </h2>
            <div className="space-y-2">
              {MAZE_GUIDES.map((m) => {
                const active = m.id === selectedMaze;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleGenerate(m.id)}
                    className={`w-full text-left p-3.5 rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-50/90 border-amber-400 text-stone-900'
                        : 'bg-white border-stone-200 hover:bg-amber-50/40 text-stone-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-sm text-stone-900">{m.title}</span>
                      <span className="text-xs text-amber-800 font-medium">{m.kidName}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {selectedMaze === 'random-walls' && (
            <div className="space-y-2 pt-2 border-t border-amber-100">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="density-slider" className="font-semibold text-stone-700">
                  Boulder Density
                </label>
                <span className="font-mono font-semibold text-stone-900 tabular-nums">
                  {scatterDensity}%
                </span>
              </div>
              <input
                id="density-slider"
                type="range"
                min={10}
                max={48}
                value={scatterDensity}
                onChange={(e) => setScatterDensity(Number(e.target.value))}
                className="w-full accent-amber-700 cursor-pointer"
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleGenerate(selectedMaze)}
              className="h-10 inline-flex items-center justify-center gap-2 px-4 text-sm font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg transition-colors cursor-pointer"
            >
              <Wand2 className="w-4 h-4" />
              Generate New
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="h-10 inline-flex items-center justify-center gap-2 px-4 text-sm font-medium text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
              Empty Grid
            </button>
          </div>

          <div className="bg-amber-50/60 border border-amber-200/80 rounded-xl p-4 space-y-2.5">
            <div className="text-xs font-bold text-stone-900">
              How {activeGuide.kidName} Works
            </div>
            <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
              {activeGuide.howItWorks}
            </p>
            <div className="text-xs text-stone-600 pt-1 border-t border-amber-200/60">
              <strong className="text-stone-800">Best test:</strong> {activeGuide.greatFor}
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-amber-200/80 rounded-xl p-4 sm:p-5 space-y-4">
          <GridBoard
            grid={grid}
            start={start}
            target={target}
            drawTool="wall"
            cellStates={new Map()}
            showOrderNumbers={false}
            isInteractiveLocked={false}
            onCellPaint={(r, c, mode) => {
              setGrid((prev) => {
                const copy = prev.map((row) => row.slice());
                copy[r][c] = {
                  row: r,
                  col: c,
                  isWall: mode === 'wall',
                  weight: mode === 'weight' ? 5 : 1,
                };
                return copy;
              });
            }}
            onMoveStart={() => {}}
            onMoveTarget={() => {}}
          />

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-amber-100 text-xs text-stone-600">
            <span>You can also click and drag on this preview to fine-tune walls</span>
            <div className="flex items-center gap-4 font-mono tabular-nums text-stone-800">
              <span>Open: {stats.open}</span>
              <span>Walls: {stats.walls}</span>
              <span>Mud (5×): {stats.weights}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
