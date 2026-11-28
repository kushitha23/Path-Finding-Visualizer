import React from 'react';
import { generateMazeGrid } from '../algorithms/mazes';
import { CompareView } from '../components/CompareView';
import { AlgorithmId, Coord, GridCellData, MazeId } from '../types/pathfinding';

interface ComparisonPageProps {
  grid: GridCellData[][];
  setGrid: React.Dispatch<React.SetStateAction<GridCellData[][]>>;
  start: Coord;
  target: Coord;
  allowDiagonal: boolean;
  speedMs: number;
  onInspectInVisualizer: (id: AlgorithmId) => void;
}

export const ComparisonPage: React.FC<ComparisonPageProps> = ({
  grid,
  setGrid,
  start,
  target,
  allowDiagonal,
  speedMs,
  onInspectInVisualizer,
}) => {
  const applyScenario = (mazeId: MazeId) => {
    setGrid(
      generateMazeGrid(mazeId, grid.length, grid[0]?.length ?? 41, start, target)
    );
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
            Algorithm Comparison
          </h1>
          <p className="text-sm sm:text-base text-stone-600">
            Race multiple explorers on the exact same grid to see who checks the fewest tiles and
            who finds the shortest or cheapest route.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-stone-500">Quick Test Scenarios:</span>
          <button
            type="button"
            onClick={() => applyScenario('concave-trap')}
            className="px-3 py-1.5 text-xs font-medium text-stone-700 bg-white border border-amber-300/80 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            U-Wall Trap (Greedy vs A*)
          </button>
          <button
            type="button"
            onClick={() => applyScenario('weighted-terrain')}
            className="px-3 py-1.5 text-xs font-medium text-stone-700 bg-white border border-amber-300/80 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Muddy Terrain (Dijkstra vs BFS)
          </button>
          <button
            type="button"
            onClick={() => applyScenario('recursive-division')}
            className="px-3 py-1.5 text-xs font-medium text-stone-700 bg-white border border-amber-300/80 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            Classic Maze
          </button>
        </div>
      </div>

      <CompareView
        grid={grid}
        start={start}
        target={target}
        allowDiagonal={allowDiagonal}
        speedMs={speedMs}
        onInspectInSandbox={onInspectInVisualizer}
      />
    </div>
  );
};
