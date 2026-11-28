import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  Eraser,
  FastForward,
  Flag,
  Hash,
  Layers,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SkipBack,
  SkipForward,
  Square,
  Trash2,
  Wand2,
} from 'lucide-react';
import { ALGORITHM_CATALOG, ALGORITHM_ORDER } from '../algorithms/algorithmCatalog';
import { createEmptyGrid, generateMazeGrid } from '../algorithms/mazes';
import { coordsEqual, executePathfinding } from '../algorithms/pathfinding';
import { deriveVisualFrame } from '../algorithms/visualizerState';
import { GridBoard, HoveredCellInfo } from '../components/GridBoard';
import {
  AlgorithmId,
  AlgorithmResult,
  Coord,
  DrawTool,
  ExecutionStatus,
  GridCellData,
  GridPreset,
  MazeId,
  PageId,
} from '../types/pathfinding';

export const GRID_PRESETS: GridPreset[] = [
  { id: 'compact', label: 'Compact (15 × 25)', rows: 15, cols: 25 },
  { id: 'standard', label: 'Standard (21 × 41)', rows: 21, cols: 41 },
  { id: 'dense', label: 'Dense (27 × 53)', rows: 27, cols: 53 },
];

export const MAZE_OPTIONS: Array<{ id: MazeId; label: string }> = [
  { id: 'recursive-division', label: 'Recursive Division Maze' },
  { id: 'prims', label: "Randomized Prim's Maze" },
  { id: 'random-walls', label: 'Random Obstacles (28%)' },
  { id: 'weighted-terrain', label: 'Muddy Terrain (Cost 5×)' },
  { id: 'concave-trap', label: 'U-Shape Trap (Greedy vs A*)' },
];

interface VisualizerPageProps {
  grid: GridCellData[][];
  setGrid: React.Dispatch<React.SetStateAction<GridCellData[][]>>;
  start: Coord;
  setStart: React.Dispatch<React.SetStateAction<Coord>>;
  target: Coord;
  setTarget: React.Dispatch<React.SetStateAction<Coord>>;
  presetId: GridPreset['id'];
  onChangePreset: (id: GridPreset['id']) => void;
  selectedAlgorithm: AlgorithmId;
  setSelectedAlgorithm: React.Dispatch<React.SetStateAction<AlgorithmId>>;
  allowDiagonal: boolean;
  setAllowDiagonal: React.Dispatch<React.SetStateAction<boolean>>;
  speedMs: number;
  setSpeedMs: React.Dispatch<React.SetStateAction<number>>;
  autoRunTrigger: number;
  onNavigate: (page: PageId) => void;
}

export const VisualizerPage: React.FC<VisualizerPageProps> = ({
  grid,
  setGrid,
  start,
  setStart,
  target,
  setTarget,
  presetId,
  onChangePreset,
  selectedAlgorithm,
  setSelectedAlgorithm,
  allowDiagonal,
  setAllowDiagonal,
  speedMs,
  setSpeedMs,
  autoRunTrigger,
  onNavigate,
}) => {
  const [selectedMaze, setSelectedMaze] = useState<MazeId>('recursive-division');
  const [drawTool, setDrawTool] = useState<DrawTool>('wall');
  const [showOrderNumbers, setShowOrderNumbers] = useState(false);

  const [result, setResult] = useState<AlgorithmResult | null>(null);
  const [cursor, setCursor] = useState(0);
  const [status, setStatus] = useState<ExecutionStatus>('idle');
  const [hoveredCell, setHoveredCell] = useState<HoveredCellInfo | null>(null);

  const timerRef = useRef<number | null>(null);
  const lastAutoRunRef = useRef(0);

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const clearExecution = useCallback(() => {
    stopTimer();
    setResult(null);
    setCursor(0);
    setStatus('idle');
  }, [stopTimer]);

  const frame = useMemo(() => deriveVisualFrame(result, cursor), [result, cursor]);

  useEffect(() => {
    if (status !== 'running' || !result) {
      stopTimer();
      return;
    }

    const totalFrames = result.steps.length + (result.found ? result.path.length : 0);
    if (totalFrames === 0) {
      setStatus(result.found ? 'completed' : 'unreachable');
      return;
    }

    const stepsPerTick = speedMs <= 4 ? 3 : speedMs <= 10 ? 2 : 1;
    const intervalMs = Math.max(8, speedMs);

    timerRef.current = window.setInterval(() => {
      setCursor((prev) => {
        const next = Math.min(totalFrames, prev + stepsPerTick);
        if (next >= totalFrames) {
          stopTimer();
          setStatus(result.found ? 'completed' : 'unreachable');
        }
        return next;
      });
    }, intervalMs);

    return () => stopTimer();
  }, [status, result, speedMs, stopTimer]);

  useEffect(() => {
    if (autoRunTrigger > 0 && autoRunTrigger !== lastAutoRunRef.current) {
      lastAutoRunRef.current = autoRunTrigger;
      const computed = executePathfinding(selectedAlgorithm, grid, start, target, {
        allowDiagonal,
      });
      setResult(computed);
      setCursor(0);
      const total = computed.steps.length + (computed.found ? computed.path.length : 0);
      setStatus(total > 0 ? 'running' : computed.found ? 'completed' : 'unreachable');
    }
  }, [allowDiagonal, autoRunTrigger, grid, selectedAlgorithm, start, target]);

  const ensureComputedResult = useCallback((): AlgorithmResult => {
    if (result && result.algorithmId === selectedAlgorithm) {
      return result;
    }
    const computed = executePathfinding(selectedAlgorithm, grid, start, target, {
      allowDiagonal,
    });
    setResult(computed);
    return computed;
  }, [allowDiagonal, grid, result, selectedAlgorithm, start, target]);

  const handleStartOrToggle = useCallback(() => {
    if (status === 'running') {
      stopTimer();
      setStatus('paused');
      return;
    }
    if (status === 'paused' && result) {
      setStatus('running');
      return;
    }
    const computed = executePathfinding(selectedAlgorithm, grid, start, target, {
      allowDiagonal,
    });
    setResult(computed);
    setCursor(0);
    const total = computed.steps.length + (computed.found ? computed.path.length : 0);
    if (total === 0) {
      setStatus(computed.found ? 'completed' : 'unreachable');
    } else {
      setStatus('running');
    }
  }, [allowDiagonal, grid, result, selectedAlgorithm, start, status, stopTimer, target]);

  const handleStop = useCallback(() => {
    clearExecution();
  }, [clearExecution]);

  const handleStepForward = useCallback(() => {
    stopTimer();
    const activeResult = ensureComputedResult();
    const totalFrames =
      activeResult.steps.length + (activeResult.found ? activeResult.path.length : 0);
    setCursor((prev) => {
      const next = Math.min(totalFrames, prev + 1);
      setStatus(next >= totalFrames ? (activeResult.found ? 'completed' : 'unreachable') : 'paused');
      return next;
    });
  }, [ensureComputedResult, stopTimer]);

  const handleStepBackward = useCallback(() => {
    if (!result) return;
    stopTimer();
    setCursor((prev) => {
      const next = Math.max(0, prev - 1);
      setStatus(next === 0 ? 'idle' : 'paused');
      return next;
    });
  }, [result, stopTimer]);

  const handleJumpToEnd = useCallback(() => {
    stopTimer();
    const activeResult = ensureComputedResult();
    const totalFrames =
      activeResult.steps.length + (activeResult.found ? activeResult.path.length : 0);
    setCursor(totalFrames);
    setStatus(activeResult.found ? 'completed' : 'unreachable');
  }, [ensureComputedResult, stopTimer]);

  const handleScrub = useCallback(
    (nextCursor: number) => {
      if (!result) return;
      stopTimer();
      const totalFrames = result.steps.length + (result.found ? result.path.length : 0);
      const clamped = Math.max(0, Math.min(totalFrames, nextCursor));
      setCursor(clamped);
      if (clamped === 0) setStatus('idle');
      else if (clamped >= totalFrames) setStatus(result.found ? 'completed' : 'unreachable');
      else setStatus('paused');
    },
    [result, stopTimer]
  );

  const handleCellPaint = useCallback(
    (row: number, col: number, mode: 'wall' | 'weight' | 'erase') => {
      clearExecution();
      setGrid((prev) => {
        const current = prev[row][col];
        const nextIsWall = mode === 'wall';
        const nextWeight = mode === 'weight' ? 5 : 1;
        if (current.isWall === nextIsWall && current.weight === nextWeight) return prev;
        const copy = prev.map((r) => r.slice());
        copy[row][col] = { row, col, isWall: nextIsWall, weight: nextWeight };
        return copy;
      });
    },
    [clearExecution, setGrid]
  );

  const handleMoveStart = useCallback(
    (coord: Coord) => {
      if (coordsEqual(coord, target)) return;
      clearExecution();
      setStart(coord);
      setGrid((prev) => {
        if (!prev[coord.row][coord.col].isWall && prev[coord.row][coord.col].weight === 1) {
          return prev;
        }
        const copy = prev.map((r) => r.slice());
        copy[coord.row][coord.col] = { ...copy[coord.row][coord.col], isWall: false, weight: 1 };
        return copy;
      });
    },
    [clearExecution, setGrid, setStart, target]
  );

  const handleMoveTarget = useCallback(
    (coord: Coord) => {
      if (coordsEqual(coord, start)) return;
      clearExecution();
      setTarget(coord);
      setGrid((prev) => {
        if (!prev[coord.row][coord.col].isWall && prev[coord.row][coord.col].weight === 1) {
          return prev;
        }
        const copy = prev.map((r) => r.slice());
        copy[coord.row][coord.col] = { ...copy[coord.row][coord.col], isWall: false, weight: 1 };
        return copy;
      });
    },
    [clearExecution, setGrid, setTarget, start]
  );

  const handleClearBoard = useCallback(() => {
    clearExecution();
    setGrid(createEmptyGrid(grid.length, grid[0]?.length ?? 41));
  }, [clearExecution, grid, setGrid]);

  const handleGenerateMaze = useCallback(
    (mazeToBuild: MazeId = selectedMaze) => {
      clearExecution();
      setSelectedMaze(mazeToBuild);
      setGrid(
        generateMazeGrid(mazeToBuild, grid.length, grid[0]?.length ?? 41, start, target)
      );
    },
    [clearExecution, grid, selectedMaze, setGrid, start, target]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleStartOrToggle();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        handleStepForward();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        handleStepBackward();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleStartOrToggle, handleStepBackward, handleStepForward]);

  const activeAlgoInfo = ALGORITHM_CATALOG[selectedAlgorithm];
  const totalFrames = frame.totalFrames;

  const statusDisplay = useMemo(() => {
    if (status === 'running') {
      return {
        label: 'Searching...',
        colorClass: 'text-amber-800',
        icon: <Play className="w-4 h-4 fill-current shrink-0" />,
      };
    }
    if (status === 'paused') {
      return {
        label: 'Paused · Step Mode',
        colorClass: 'text-orange-700',
        icon: <Pause className="w-4 h-4 shrink-0" />,
      };
    }
    if (status === 'completed') {
      return {
        label: result?.adjacent ? 'Right Next Door!' : 'Treasure Found!',
        colorClass: 'text-emerald-700',
        icon: <CheckCircle2 className="w-4 h-4 shrink-0" />,
      };
    }
    if (status === 'unreachable') {
      return {
        label: 'Blocked (No Path)',
        colorClass: 'text-rose-700',
        icon: <AlertTriangle className="w-4 h-4 shrink-0" />,
      };
    }
    return {
      label: 'Ready',
      colorClass: 'text-stone-600',
      icon: <Compass className="w-4 h-4 shrink-0" />,
    };
  }, [result?.adjacent, status]);

  return (
    <div className="space-y-5 pb-8">
      {/* Page Title & Quick Tip */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
            Pathfinding Visualizer
          </h1>
          <p className="text-sm text-stone-600">
            Currently using <strong className="text-stone-900">{activeAlgoInfo.name}</strong> (
            {activeAlgoInfo.kidTitle}). Draw obstacles or muddy tiles, then press Start!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500">
          <span>Drag green Start or red Goal to move</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onNavigate('compare')}
            className="inline-flex items-center gap-1 font-semibold text-amber-800 hover:underline cursor-pointer"
          >
            Race on This Grid
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Workspace Configuration Toolbar */}
      <div className="bg-white border border-amber-200/80 rounded-xl p-3.5 sm:p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label
              htmlFor="algorithm-select"
              className="text-xs font-semibold text-stone-600 whitespace-nowrap"
            >
              Explorer
            </label>
            <select
              id="algorithm-select"
              value={selectedAlgorithm}
              onChange={(e) => {
                clearExecution();
                setSelectedAlgorithm(e.target.value as AlgorithmId);
              }}
              className="h-9 px-3 text-sm font-medium bg-amber-50/60 border border-amber-300/80 rounded-lg text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600 cursor-pointer"
            >
              {ALGORITHM_ORDER.map((id) => (
                <option key={id} value={id}>
                  {ALGORITHM_CATALOG[id].name} — {ALGORITHM_CATALOG[id].kidTitle}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <label htmlFor="maze-select" className="sr-only">
              Maze Pattern
            </label>
            <select
              id="maze-select"
              value={selectedMaze}
              onChange={(e) => handleGenerateMaze(e.target.value as MazeId)}
              className="h-9 px-3 text-sm font-medium bg-amber-50/60 border border-amber-300/80 rounded-lg text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600 cursor-pointer"
            >
              {MAZE_OPTIONS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => handleGenerateMaze(selectedMaze)}
              className="h-9 inline-flex items-center gap-1.5 px-3 text-xs font-semibold text-stone-800 bg-amber-100/80 hover:bg-amber-200/80 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Wand2 className="w-3.5 h-3.5" />
              Generate
            </button>
          </div>

          <select
            aria-label="Grid Dimensions"
            value={presetId}
            onChange={(e) => {
              clearExecution();
              onChangePreset(e.target.value as GridPreset['id']);
            }}
            className="h-9 px-2.5 text-xs font-medium bg-amber-50/60 border border-amber-300/80 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-600 cursor-pointer"
          >
            {GRID_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>

          <div className="flex items-center p-0.5 bg-amber-50 border border-amber-200/70 rounded-lg">
            <button
              type="button"
              onClick={() => {
                clearExecution();
                setAllowDiagonal(false);
              }}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                !allowDiagonal
                  ? 'bg-white text-amber-900 font-semibold shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              4-Way
            </button>
            <button
              type="button"
              onClick={() => {
                clearExecution();
                setAllowDiagonal(true);
              }}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                allowDiagonal
                  ? 'bg-white text-amber-900 font-semibold shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              8-Way Diag
            </button>
          </div>
        </div>

        {/* Drawing Tools & Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Drawing tools"
            className="flex items-center gap-1 p-1 bg-amber-50 border border-amber-200/70 rounded-lg"
          >
            <button
              type="button"
              onClick={() => setDrawTool('wall')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                drawTool === 'wall'
                  ? 'bg-white text-stone-900 font-semibold shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <span className="w-2.5 h-2.5 bg-stone-800 rounded-xs" aria-hidden="true" />
              Wall
            </button>
            <button
              type="button"
              onClick={() => setDrawTool('weight')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                drawTool === 'weight'
                  ? 'bg-white text-stone-900 font-semibold shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-stone-700" />
              Mud (5×)
            </button>
            <button
              type="button"
              onClick={() => setDrawTool('erase')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                drawTool === 'erase'
                  ? 'bg-white text-stone-900 font-semibold shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Eraser className="w-3.5 h-3.5" />
              Erase
            </button>
            <button
              type="button"
              onClick={() => setDrawTool('start')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                drawTool === 'start'
                  ? 'bg-white text-stone-900 font-semibold shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Flag className="w-3.5 h-3.5 text-emerald-700" />
              Start
            </button>
            <button
              type="button"
              onClick={() => setDrawTool('target')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                drawTool === 'target'
                  ? 'bg-white text-stone-900 font-semibold shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <MapPin className="w-3.5 h-3.5 text-rose-600" />
              Goal
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowOrderNumbers((v) => !v)}
            className={`h-8 inline-flex items-center gap-1 px-2.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              showOrderNumbers
                ? 'bg-amber-100 border-amber-400 text-amber-900'
                : 'bg-white border-stone-300 text-stone-700 hover:bg-amber-50'
            }`}
          >
            <Hash className="w-3.5 h-3.5" />
            Step #
          </button>

          <button
            type="button"
            onClick={clearExecution}
            className="h-8 inline-flex items-center gap-1 px-2.5 text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear Path
          </button>
          <button
            type="button"
            onClick={handleClearBoard}
            className="h-8 inline-flex items-center gap-1 px-2.5 text-xs font-medium text-rose-700 bg-white border border-rose-200 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Clear All
          </button>
        </div>
      </div>

      {/* Main Two-Zone Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 xl:col-span-9 bg-white border border-amber-200/80 rounded-xl p-4 sm:p-5 space-y-4">
          <GridBoard
            grid={grid}
            start={start}
            target={target}
            drawTool={drawTool}
            cellStates={frame.cellStates}
            showOrderNumbers={showOrderNumbers}
            isInteractiveLocked={status === 'running'}
            onCellPaint={handleCellPaint}
            onMoveStart={handleMoveStart}
            onMoveTarget={handleMoveTarget}
            onHoverCell={setHoveredCell}
          />

          {/* Legend & Hover Telemetry */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-amber-100 text-xs text-stone-600">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-emerald-700 inline-block" />
                Home (Start)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-rose-600 inline-block" />
                Treasure (Goal)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-stone-800 inline-block" />
                Wall
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-stone-200 border border-stone-400 weight-pattern inline-block" />
                Mud (Cost 5)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-amber-100 border border-amber-400 inline-block" />
                Next to Check
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-amber-200 border border-amber-300 inline-block" />
                Already Checked
              </span>
              {selectedAlgorithm === 'bidirectional' && (
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-xs bg-orange-200 border border-orange-300 inline-block" />
                  Friend from Goal
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-xs bg-emerald-500 border border-emerald-600 inline-block" />
                Winning Path
              </span>
            </div>

            <div className="font-mono text-xs text-stone-600 tabular-nums shrink-0 min-h-[18px]">
              {hoveredCell ? (
                <span>
                  ({hoveredCell.row}, {hoveredCell.col}) ·{' '}
                  {hoveredCell.isWall ? 'Wall' : `Cost ${hoveredCell.weight}`}
                  {hoveredCell.visual?.visitOrder !== undefined
                    ? ` · Step #${hoveredCell.visual.visitOrder}`
                    : ''}
                  {hoveredCell.visual?.score
                    ? ` · g=${hoveredCell.visual.score.g} h=${hoveredCell.visual.score.h} f=${hoveredCell.visual.score.f}`
                    : ''}
                </span>
              ) : (
                <span className="text-stone-400">Hover a tile to see its position &amp; cost</span>
              )}
            </div>
          </div>
        </div>

        {/* Right Deck: Playback, Metrics & Step Inspector */}
        <aside className="lg:col-span-4 xl:col-span-3 bg-white border border-amber-200/80 rounded-xl p-5 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-base font-bold text-stone-900">Controls</h2>
              <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusDisplay.colorClass}`}>
                {statusDisplay.icon}
                {statusDisplay.label}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleStartOrToggle}
                className="h-10 inline-flex items-center justify-center gap-2 px-4 text-sm font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg transition-colors cursor-pointer"
              >
                {status === 'running' ? (
                  <>
                    <Pause className="w-4 h-4" />
                    Pause
                  </>
                ) : status === 'paused' ? (
                  <>
                    <Play className="w-4 h-4" />
                    Resume
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    {status === 'completed' || status === 'unreachable' ? 'Replay' : 'Start'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleStop}
                disabled={status === 'idle' && !result}
                className="h-10 inline-flex items-center justify-center gap-2 px-4 text-sm font-medium text-stone-700 bg-amber-50 hover:bg-amber-100 border border-amber-200/70 disabled:opacity-45 disabled:pointer-events-none rounded-lg transition-colors cursor-pointer"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
                Stop
              </button>
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between text-xs font-medium text-stone-600">
                <span>Step-by-Step</span>
                <span className="font-mono tabular-nums text-stone-800">
                  {cursor} / {totalFrames}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleStepBackward}
                  disabled={!result || cursor <= 0}
                  className="h-9 inline-flex items-center justify-center gap-1 px-2 text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-amber-50 disabled:opacity-40 disabled:pointer-events-none rounded-lg transition-colors cursor-pointer"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleStepForward}
                  disabled={result !== null && cursor >= totalFrames && totalFrames > 0}
                  className="h-9 inline-flex items-center justify-center gap-1 px-2 text-xs font-semibold text-amber-900 bg-amber-100/80 border border-amber-300 hover:bg-amber-200/80 disabled:opacity-40 disabled:pointer-events-none rounded-lg transition-colors cursor-pointer"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  Next
                </button>
                <button
                  type="button"
                  onClick={handleJumpToEnd}
                  className="h-9 inline-flex items-center justify-center gap-1 px-2 text-xs font-medium text-stone-700 bg-white border border-stone-300 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                >
                  <FastForward className="w-3.5 h-3.5" />
                  Finish
                </button>
              </div>

              {totalFrames > 0 && (
                <input
                  type="range"
                  aria-label="Execution step scrubber"
                  min={0}
                  max={totalFrames}
                  value={cursor}
                  onChange={(e) => handleScrub(Number(e.target.value))}
                  className="w-full accent-amber-700 cursor-pointer"
                />
              )}
            </div>

            <div className="space-y-2 pt-2 border-t border-amber-100">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="speed-slider" className="font-medium text-stone-600">
                  Speed
                </label>
                <span className="font-mono font-semibold text-stone-900 tabular-nums">
                  {speedMs} ms/step
                </span>
              </div>
              <input
                id="speed-slider"
                type="range"
                min={2}
                max={120}
                value={122 - speedMs}
                onChange={(e) => setSpeedMs(122 - Number(e.target.value))}
                className="w-full accent-amber-700 cursor-pointer"
              />
              <div className="flex items-center justify-between gap-1 text-[11px]">
                {[
                  { label: 'Slow', ms: 85 },
                  { label: 'Normal', ms: 24 },
                  { label: 'Fast', ms: 10 },
                  { label: 'Ultra', ms: 2 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setSpeedMs(preset.ms)}
                    className={`px-2 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                      speedMs === preset.ms
                        ? 'bg-stone-900 text-amber-50'
                        : 'text-stone-600 hover:bg-amber-50'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-amber-200/60">
            <h3 className="font-display text-sm font-bold text-stone-900">Results</h3>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-amber-50/55 border border-amber-200/70 rounded-lg p-3">
                <div className="text-xs text-stone-500">Tiles Checked</div>
                <div className="mt-1 font-mono text-lg font-semibold text-stone-900 tabular-nums">
                  {result ? frame.visitedCount : '0'}
                </div>
              </div>
              <div className="bg-amber-50/55 border border-amber-200/70 rounded-lg p-3">
                <div className="text-xs text-stone-500">Path Steps</div>
                <div className="mt-1 font-mono text-lg font-semibold text-stone-900 tabular-nums">
                  {result
                    ? status === 'completed' || cursor >= totalFrames
                      ? result.found
                        ? `${result.pathLength}`
                        : 'None'
                      : frame.isPathRevealing
                      ? `${Math.max(0, frame.revealedPathLength - 1)}`
                      : '—'
                    : '—'}
                </div>
              </div>
              <div className="bg-amber-50/55 border border-amber-200/70 rounded-lg p-3">
                <div className="text-xs text-stone-500">Total Cost</div>
                <div className="mt-1 font-mono text-lg font-semibold text-stone-900 tabular-nums">
                  {result && (status === 'completed' || cursor >= totalFrames) && result.found
                    ? result.pathCost
                    : '—'}
                </div>
              </div>
              <div className="bg-amber-50/55 border border-amber-200/70 rounded-lg p-3">
                <div className="text-xs text-stone-500">Think Time</div>
                <div className="mt-1 font-mono text-lg font-semibold text-stone-900 tabular-nums">
                  {result ? `${result.executionTimeMs.toFixed(2)} ms` : '—'}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-stone-600">Shortest Path Guarantee</span>
              {activeAlgoInfo.shortestPathGuarantee ? (
                result?.hasWeightsInGrid &&
                (selectedAlgorithm === 'bfs' || selectedAlgorithm === 'bidirectional') ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-amber-800">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                    Ignores Mud (5×)
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    Always Best
                  </span>
                )
              ) : (
                <span className="inline-flex items-center gap-1 font-semibold text-stone-600">
                  <ShieldCheck className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                  Not Guaranteed
                </span>
              )}
            </div>
          </div>

          <div className="space-y-2 pt-4 border-t border-amber-200/60">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-stone-900">What Is It Thinking?</span>
              <span className="font-mono text-stone-500 tabular-nums">
                Waiting: {frame.frontierCount}
              </span>
            </div>
            <p className="text-xs text-stone-700 leading-relaxed bg-amber-50/55 border border-amber-200/70 rounded-lg p-3 min-h-[64px]">
              {frame.activeMessage}
            </p>
            {frame.activeScore && (
              <div className="flex items-center justify-between font-mono text-xs text-stone-600 px-1">
                <span>walked g={frame.activeScore.g}</span>
                <span>guess h={frame.activeScore.h}</span>
                <span className="font-semibold text-stone-900">total f={frame.activeScore.f}</span>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
