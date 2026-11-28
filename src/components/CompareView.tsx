import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SkipForward,
} from 'lucide-react';
import { ALGORITHM_CATALOG, ALGORITHM_ORDER } from '../algorithms/algorithmCatalog';
import { executePathfinding } from '../algorithms/pathfinding';
import { deriveVisualFrame } from '../algorithms/visualizerState';
import {
  AlgorithmId,
  AlgorithmResult,
  Coord,
  GridCellData,
} from '../types/pathfinding';
import { GridBoard } from './GridBoard';

interface CompareViewProps {
  grid: GridCellData[][];
  start: Coord;
  target: Coord;
  allowDiagonal: boolean;
  speedMs: number;
  onInspectInSandbox: (algorithmId: AlgorithmId) => void;
}

export const CompareView: React.FC<CompareViewProps> = ({
  grid,
  start,
  target,
  allowDiagonal,
  speedMs,
  onInspectInSandbox,
}) => {
  const [selectedAlgos, setSelectedAlgos] = useState<AlgorithmId[]>([
    'astar',
    'dijkstra',
    'bfs',
    'greedy',
  ]);
  const [compareResults, setCompareResults] = useState<Record<AlgorithmId, AlgorithmResult> | null>(
    null
  );
  const [syncCursor, setSyncCursor] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = useRef<number | null>(null);

  const allBenchmarkResults = useMemo(() => {
    const out = {} as Record<AlgorithmId, AlgorithmResult>;
    for (const id of ALGORITHM_ORDER) {
      out[id] = executePathfinding(id, grid, start, target, { allowDiagonal });
    }
    return out;
  }, [grid, start, target, allowDiagonal]);

  const maxSyncFrames = useMemo(() => {
    if (!compareResults) return 0;
    return Math.max(
      0,
      ...selectedAlgos.map((id) => {
        const res = compareResults[id];
        return res.steps.length + (res.found ? res.path.length : 0);
      })
    );
  }, [compareResults, selectedAlgos]);

  useEffect(() => {
    if (!isPlaying || !compareResults) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      return;
    }

    timerRef.current = window.setInterval(() => {
      setSyncCursor((prev) => {
        if (prev >= maxSyncFrames) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, Math.max(8, speedMs));

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [isPlaying, compareResults, maxSyncFrames, speedMs]);

  useEffect(() => {
    setIsPlaying(false);
    setCompareResults(null);
    setSyncCursor(0);
  }, [grid, start, target, allowDiagonal]);

  const toggleAlgorithm = (id: AlgorithmId) => {
    setSelectedAlgos((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 2) return prev;
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const handleRunSyncCompare = () => {
    setCompareResults(allBenchmarkResults);
    setSyncCursor(0);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (!compareResults) {
      handleRunSyncCompare();
      return;
    }
    if (syncCursor >= maxSyncFrames) {
      setSyncCursor(0);
      setIsPlaying(true);
      return;
    }
    setIsPlaying((p) => !p);
  };

  const handleStepSync = () => {
    if (!compareResults) {
      setCompareResults(allBenchmarkResults);
      setSyncCursor(1);
      setIsPlaying(false);
      return;
    }
    setIsPlaying(false);
    setSyncCursor((prev) => Math.min(maxSyncFrames, prev + 1));
  };

  const handleResetSync = () => {
    setIsPlaying(false);
    setSyncCursor(0);
    setCompareResults(null);
  };

  const maxVisitedInTable = useMemo(() => {
    return Math.max(
      1,
      ...ALGORITHM_ORDER.map((id) => allBenchmarkResults[id].visitedCount)
    );
  }, [allBenchmarkResults]);

  return (
    <section
      id="compare"
      className="bg-white border border-amber-200/80 rounded-xl p-6 sm:p-8 space-y-8"
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-amber-200/60 pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="font-display text-2xl font-bold tracking-tight text-stone-900">
            Synchronized Algorithm Comparison
          </h2>
          <p className="text-sm text-stone-600 leading-relaxed">
            Execute up to four algorithms simultaneously on the exact same grid layout and compare
            every algorithm&apos;s node expansion efficiency, path optimality, and runtime below.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" />
                Pause Race
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                {compareResults && syncCursor > 0 && syncCursor < maxSyncFrames
                  ? 'Resume Race'
                  : 'Run Side-by-Side'}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleStepSync}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-stone-700 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <SkipForward className="w-4 h-4" />
            Step +1
          </button>
          <button
            type="button"
            onClick={handleResetSync}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-stone-700 bg-white border border-stone-300 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>

      {/* Algorithm Selector for Side-by-Side Cards */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-amber-50 border border-amber-200/70 rounded-lg">
          {ALGORITHM_ORDER.map((id) => {
            const active = selectedAlgos.includes(id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => toggleAlgorithm(id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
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
        <div className="text-xs text-stone-500 font-mono tabular-nums">
          Selected {selectedAlgos.length} of 4 slots · Frame {syncCursor} / {maxSyncFrames}
        </div>
      </div>

      {/* Side-by-Side Synchronized Mini Grids */}
      <div
        className={`grid gap-6 ${
          selectedAlgos.length === 2
            ? 'grid-cols-1 md:grid-cols-2'
            : selectedAlgos.length === 3
            ? 'grid-cols-1 md:grid-cols-3'
            : 'grid-cols-1 md:grid-cols-2 xl:grid-cols-4'
        }`}
      >
        {selectedAlgos.map((id) => {
          const info = ALGORITHM_CATALOG[id];
          const res = compareResults ? compareResults[id] : allBenchmarkResults[id];
          const frame = deriveVisualFrame(compareResults ? res : null, syncCursor);
          const totalAlgoFrames = res.steps.length + (res.found ? res.path.length : 0);
          const finished = compareResults !== null && syncCursor >= totalAlgoFrames;

          return (
            <div
              key={id}
              className="border border-amber-200/80 rounded-lg p-4 bg-amber-50/35 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-stone-900">
                    {info.name}
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    {info.shortestPathGuarantee ? 'Optimal shortest path' : 'Heuristic / non-optimal'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onInspectInSandbox(id)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-amber-800 hover:text-amber-950 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Inspect
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              <GridBoard
                grid={grid}
                start={start}
                target={target}
                drawTool="wall"
                cellStates={frame.cellStates}
                showOrderNumbers={false}
                isInteractiveLocked={true}
                compact={true}
                onCellPaint={() => {}}
                onMoveStart={() => {}}
                onMoveTarget={() => {}}
              />

              <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                <div>
                  <div className="text-stone-500">Visited</div>
                  <div className="font-mono font-semibold text-stone-900 tabular-nums">
                    {compareResults ? frame.visitedCount : res.visitedCount}
                  </div>
                </div>
                <div>
                  <div className="text-stone-500">Path Steps</div>
                  <div className="font-mono font-semibold text-stone-900 tabular-nums">
                    {compareResults
                      ? finished
                        ? res.found
                          ? res.pathLength
                          : 'None'
                        : '—'
                      : res.found
                      ? res.pathLength
                      : 'None'}
                  </div>
                </div>
                <div>
                  <div className="text-stone-500">Cost</div>
                  <div className="font-mono font-semibold text-stone-900 tabular-nums">
                    {compareResults
                      ? finished
                        ? res.found
                          ? res.pathCost
                          : '—'
                        : '—'
                      : res.found
                      ? res.pathCost
                      : '—'}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full 6-Algorithm Benchmark Matrix on Current Grid */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-semibold text-stone-900">
              All-Algorithm Benchmark on Current Grid
            </h3>
            <p className="text-xs text-stone-500">
              Live measurements computed across identical obstacles, terrain weights, and endpoints.
            </p>
          </div>
          <span className="text-xs font-mono text-stone-500 tabular-nums">
            Grid: {grid.length} × {grid[0]?.length ?? 0} · {allowDiagonal ? '8-way Diagonal' : '4-way Cardinal'}
          </span>
        </div>

        <div className="overflow-x-auto border border-amber-200/80 rounded-lg">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-amber-50/70 border-b border-amber-200/70 text-xs font-semibold text-stone-700">
                <th className="py-3 px-4">Algorithm</th>
                <th className="py-3 px-4">Visited Nodes</th>
                <th className="py-3 px-4">Path Length</th>
                <th className="py-3 px-4">Path Cost</th>
                <th className="py-3 px-4">Compute Time</th>
                <th className="py-3 px-4">Shortest-Path Guarantee</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-amber-100 bg-white">
              {ALGORITHM_ORDER.map((id) => {
                const info = ALGORITHM_CATALOG[id];
                const res = allBenchmarkResults[id];
                const barWidth = Math.max(
                  4,
                  Math.round((res.visitedCount / maxVisitedInTable) * 100)
                );

                return (
                  <tr key={id} className="hover:bg-amber-50/40 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-stone-900">{info.name}</div>
                      <div className="text-xs text-stone-500">{info.dataStructure.split(' (')[0]}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-semibold text-stone-900 tabular-nums w-12">
                          {res.visitedCount}
                        </span>
                        <div className="w-24 h-1.5 bg-amber-100 rounded-full overflow-hidden hidden sm:block">
                          <div
                            className="h-full bg-amber-600 rounded-full"
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-stone-900">
                      {res.found ? `${res.pathLength} steps` : 'Unreachable'}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-stone-900">
                      {res.found ? res.pathCost : '—'}
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums text-stone-700">
                      {res.executionTimeMs.toFixed(3)} ms
                    </td>
                    <td className="py-3 px-4">
                      {res.shortestGuaranteed ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          Guaranteed
                        </span>
                      ) : res.hasWeightsInGrid && (id === 'bfs' || id === 'bidirectional') ? (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-800">
                          <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                          Unweighted Only
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600">
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-stone-400" />
                          Not Guaranteed
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onInspectInSandbox(id)}
                        className="text-xs font-semibold text-amber-800 hover:text-amber-950 hover:underline cursor-pointer whitespace-nowrap"
                      >
                        Load on Grid
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
