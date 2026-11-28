import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Crosshair, Play, RefreshCw } from 'lucide-react';
import { ALGORITHM_CATALOG } from '../algorithms/algorithmCatalog';
import { generateMazeGrid } from '../algorithms/mazes';
import { coordsEqual, executePathfinding } from '../algorithms/pathfinding';
import { deriveVisualFrame } from '../algorithms/visualizerState';
import { AlgorithmId, Coord, GridCellData } from '../types/pathfinding';

const HERO_ROWS = 11;
const HERO_COLS = 19;
const HERO_START: Coord = { row: 5, col: 2 };
const HERO_TARGET: Coord = { row: 5, col: 16 };
const HERO_CYCLE_ALGOS: AlgorithmId[] = ['astar', 'bidirectional', 'bfs'];

export const HeroPathCanvas: React.FC = () => {
  const [grid, setGrid] = useState<GridCellData[][]>(() =>
    generateMazeGrid('recursive-division', HERO_ROWS, HERO_COLS, HERO_START, HERO_TARGET)
  );
  const [algoIndex, setAlgoIndex] = useState(0);
  const [cursor, setCursor] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const currentAlgo = HERO_CYCLE_ALGOS[algoIndex];

  const result = useMemo(
    () =>
      executePathfinding(currentAlgo, grid, HERO_START, HERO_TARGET, {
        allowDiagonal: false,
      }),
    [currentAlgo, grid]
  );

  const totalFrames = result.steps.length + (result.found ? result.path.length : 0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setCursor(totalFrames);
      return;
    }

    const id = window.setInterval(() => {
      setCursor((prev) => {
        if (prev >= totalFrames + 18) {
          setAlgoIndex((a) => (a + 1) % HERO_CYCLE_ALGOS.length);
          return 0;
        }
        return prev + 1;
      });
    }, 55);

    return () => window.clearInterval(id);
  }, [prefersReducedMotion, totalFrames]);

  const frame = useMemo(
    () => deriveVisualFrame(result, Math.min(cursor, totalFrames)),
    [cursor, result, totalFrames]
  );

  const handleToggleWall = useCallback((r: number, c: number) => {
    const pos = { row: r, col: c };
    if (coordsEqual(pos, HERO_START) || coordsEqual(pos, HERO_TARGET)) return;
    setGrid((prev) => {
      const next = prev.map((row) => row.slice());
      next[r][c] = { ...next[r][c], isWall: !next[r][c].isWall };
      return next;
    });
    setCursor(0);
  }, []);

  const handleNewMaze = useCallback(() => {
    const usePrims = Math.random() > 0.5;
    setGrid(
      generateMazeGrid(
        usePrims ? 'prims' : 'recursive-division',
        HERO_ROWS,
        HERO_COLS,
        HERO_START,
        HERO_TARGET
      )
    );
    setCursor(0);
  }, []);

  return (
    <div className="relative bg-white border border-amber-200/90 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="text-xs text-stone-600 flex items-center gap-2">
          <span className="font-semibold text-stone-900">
            {ALGORITHM_CATALOG[currentAlgo].kidTitle}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono text-amber-800 font-semibold">
            {ALGORITHM_CATALOG[currentAlgo].shortName}
          </span>
        </div>
        <button
          type="button"
          onClick={handleNewMaze}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-stone-700 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-3 h-3" />
          New Mini Maze
        </button>
      </div>

      <div
        role="grid"
        aria-label="Live interactive pathfinding preview"
        style={{ gridTemplateColumns: `repeat(${HERO_COLS}, minmax(0, 1fr))` }}
        className="grid w-full border border-amber-300/80 bg-amber-100/50 rounded-lg overflow-hidden"
      >
        {grid.map((rowArr, r) =>
          rowArr.map((cell, c) => {
            const isStart = r === HERO_START.row && c === HERO_START.col;
            const isTarget = r === HERO_TARGET.row && c === HERO_TARGET.col;
            const visual = frame.cellStates.get(`${r},${c}`);

            let bg = 'bg-white hover:bg-amber-50';
            if (isStart) bg = 'bg-emerald-700 text-white';
            else if (isTarget) bg = 'bg-rose-600 text-white';
            else if (cell.isWall) bg = 'bg-stone-800 hover:bg-stone-700';
            else if (visual?.status === 'path') bg = 'bg-emerald-500 animate-path-pop';
            else if (visual?.status === 'intersection') bg = 'bg-orange-600 animate-cell-pop';
            else if (visual?.status === 'visited') bg = 'bg-amber-200/90 animate-cell-pop';
            else if (visual?.status === 'visited-backward') bg = 'bg-orange-200/90 animate-cell-pop';
            else if (visual?.status === 'frontier' || visual?.status === 'frontier-backward') {
              bg = 'bg-amber-100';
            }

            return (
              <button
                key={`${r}-${c}`}
                type="button"
                aria-label={`Preview cell ${r},${c}`}
                onClick={() => handleToggleWall(r, c)}
                className={`aspect-square border-[0.5px] border-amber-200/70 flex items-center justify-center transition-colors duration-150 cursor-pointer ${bg} ${
                  visual?.isCurrent ? 'ring-2 ring-inset ring-amber-800 z-10' : ''
                }`}
              >
                {isStart && <Play className="w-2.5 h-2.5 fill-current" />}
                {isTarget && <Crosshair className="w-2.5 h-2.5" />}
              </button>
            );
          })
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-stone-500">
        <span>Click any tile above to place or remove a wall</span>
        <span className="font-mono tabular-nums text-stone-700">
          Visited: {frame.visitedCount} · Steps: {result.found ? result.pathLength : '0'}
        </span>
      </div>
    </div>
  );
};
