import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  MinusCircle,
  Play,
  RotateCcw,
} from 'lucide-react';
import { ALGORITHM_CATALOG, ALGORITHM_ORDER } from '../algorithms/algorithmCatalog';
import { createEmptyGrid } from '../algorithms/mazes';
import { executePathfinding } from '../algorithms/pathfinding';
import { deriveVisualFrame } from '../algorithms/visualizerState';
import { GridBoard } from '../components/GridBoard';
import { AlgorithmId, Coord, GridCellData } from '../types/pathfinding';

interface AlgorithmsExplorerPageProps {
  selectedAlgorithm: AlgorithmId;
  onSelectAlgorithm: (id: AlgorithmId) => void;
  onTryInVisualizer: (id: AlgorithmId) => void;
}

const DEMO_ROWS = 9;
const DEMO_COLS = 15;
const DEMO_START: Coord = { row: 4, col: 2 };
const DEMO_TARGET: Coord = { row: 4, col: 12 };

function buildTailoredDemoGrid(algoId: AlgorithmId): GridCellData[][] {
  const g = createEmptyGrid(DEMO_ROWS, DEMO_COLS);

  if (algoId === 'greedy' || algoId === 'astar') {
    for (let r = 2; r <= 6; r++) g[r][8].isWall = true;
    for (let c = 5; c <= 8; c++) {
      g[2][c].isWall = true;
      g[6][c].isWall = true;
    }
  } else if (algoId === 'dijkstra') {
    for (let r = 2; r <= 6; r++) {
      for (let c = 6; c <= 8; c++) {
        g[r][c].weight = 5;
      }
    }
  } else {
    for (let r = 1; r <= 6; r++) g[r][7].isWall = true;
    g[3][10].isWall = true;
    g[4][10].isWall = true;
    g[5][10].isWall = true;
  }
  return g;
}

export const AlgorithmsExplorerPage: React.FC<AlgorithmsExplorerPageProps> = ({
  selectedAlgorithm,
  onSelectAlgorithm,
  onTryInVisualizer,
}) => {
  const info = ALGORITHM_CATALOG[selectedAlgorithm];

  const demoGrid = useMemo(() => buildTailoredDemoGrid(selectedAlgorithm), [selectedAlgorithm]);
  const demoResult = useMemo(
    () =>
      executePathfinding(selectedAlgorithm, demoGrid, DEMO_START, DEMO_TARGET, {
        allowDiagonal: false,
      }),
    [demoGrid, selectedAlgorithm]
  );

  const totalDemoFrames = demoResult.steps.length + (demoResult.found ? demoResult.path.length : 0);
  const [demoCursor, setDemoCursor] = useState(0);
  const [demoPlaying, setDemoPlaying] = useState(true);

  useEffect(() => {
    setDemoCursor(0);
    setDemoPlaying(true);
  }, [selectedAlgorithm]);

  useEffect(() => {
    if (!demoPlaying) return;
    const id = window.setInterval(() => {
      setDemoCursor((prev) => {
        if (prev >= totalDemoFrames) {
          setDemoPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 60);
    return () => window.clearInterval(id);
  }, [demoPlaying, totalDemoFrames]);

  const demoFrame = useMemo(
    () => deriveVisualFrame(demoResult, demoCursor),
    [demoCursor, demoResult]
  );

  return (
    <div className="space-y-8 pb-10">
      {/* Page Header & Selector */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
            Algorithms Explorer
          </h1>
          <p className="text-sm sm:text-base text-stone-600">
            Meet all six pathfinding explorers. Each card explains how the explorer thinks in plain
            language—alongside a live mini-demonstration and computer science details.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Choose an algorithm to explore"
          className="flex flex-wrap items-center gap-1 p-1 bg-white border border-amber-200/80 rounded-xl"
        >
          {ALGORITHM_ORDER.map((id) => {
            const active = id === selectedAlgorithm;
            return (
              <button
                key={id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => onSelectAlgorithm(id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-amber-700 text-white shadow-xs'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-amber-50'
                }`}
              >
                {ALGORITHM_CATALOG[id].shortName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Kid-Friendly Story + Live Tailored Mini-Demo */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-6 bg-white border border-amber-200/80 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
                <span>{info.category}</span>
                <span aria-hidden="true">·</span>
                <span>{info.shortestPathGuarantee ? 'Always Finds Best Path' : 'Not Always Shortest'}</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-stone-900 mt-1">
                {info.name}
              </h2>
              <p className="text-sm font-semibold text-amber-800 mt-0.5">
                Nickname: &ldquo;{info.kidTitle}&rdquo;
              </p>
            </div>

            <div className="bg-amber-50/80 border border-amber-200/90 rounded-xl p-5 space-y-2">
              <h3 className="text-xs font-bold text-amber-900">How It Works (Simple Story)</h3>
              <p className="text-sm sm:text-[15px] text-stone-800 leading-relaxed">
                {info.kidAnalogy}
              </p>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-stone-900">Three Steps It Follows</h3>
              <ol className="space-y-2">
                {info.kidSteps.map((step, i) => (
                  <li key={step} className="flex items-start gap-3 text-sm text-stone-700">
                    <span className="w-6 h-6 rounded-md bg-amber-50 border border-amber-200 font-mono text-xs font-bold text-stone-800 flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="pt-4 border-t border-amber-100 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-stone-500">Want to draw your own walls for {info.shortName}?</span>
            <button
              type="button"
              onClick={() => onTryInVisualizer(selectedAlgorithm)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Try {info.shortName} in Full Visualizer
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Tailored Mini-Demo Card */}
        <div className="lg:col-span-6 bg-white border border-amber-200/80 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-lg font-bold text-stone-900">
                Live Personality Demo
              </h3>
              <p className="text-xs text-stone-500 mt-0.5">
                {selectedAlgorithm === 'dijkstra'
                  ? 'Watch Dijkstra walk around the 5× muddy patch to save energy!'
                  : selectedAlgorithm === 'greedy'
                  ? 'Notice how Greedy sprints into the U-wall pocket before backing out.'
                  : selectedAlgorithm === 'astar'
                  ? 'Watch A* aim toward the goal while avoiding the U-wall trap.'
                  : selectedAlgorithm === 'bidirectional'
                  ? 'Watch Start (gold) and Goal (orange) meet in the middle!'
                  : `Watching ${info.shortName} solve an example obstacle course.`}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (demoCursor >= totalDemoFrames) {
                    setDemoCursor(0);
                    setDemoPlaying(true);
                  } else {
                    setDemoPlaying((p) => !p);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5" />
                {demoPlaying ? 'Running' : demoCursor >= totalDemoFrames ? 'Replay' : 'Play'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDemoCursor(0);
                  setDemoPlaying(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-stone-700 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 rounded-lg transition-colors cursor-pointer"
                title="Restart mini-demo"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <GridBoard
            grid={demoGrid}
            start={DEMO_START}
            target={DEMO_TARGET}
            drawTool="wall"
            cellStates={demoFrame.cellStates}
            showOrderNumbers={false}
            isInteractiveLocked={true}
            onCellPaint={() => {}}
            onMoveStart={() => {}}
            onMoveTarget={() => {}}
          />

          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-amber-100 text-xs">
            <div>
              <div className="text-stone-500">Tiles Checked</div>
              <div className="font-mono text-base font-semibold text-stone-900 tabular-nums">
                {demoFrame.visitedCount}
              </div>
            </div>
            <div>
              <div className="text-stone-500">Path Steps</div>
              <div className="font-mono text-base font-semibold text-stone-900 tabular-nums">
                {demoCursor >= totalDemoFrames ? demoResult.pathLength : '—'}
              </div>
            </div>
            <div>
              <div className="text-stone-500">Path Cost</div>
              <div className="font-mono text-base font-semibold text-stone-900 tabular-nums">
                {demoCursor >= totalDemoFrames ? demoResult.pathCost : '—'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Computer Science & Engineering Details */}
      <div className="bg-white border border-amber-200/80 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="border-b border-amber-100 pb-4">
          <h3 className="font-display text-xl font-bold text-stone-900">
            Under the Hood: Computer Science Details
          </h3>
          <p className="text-sm text-stone-600 mt-1">{info.workingPrinciple}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div>
            <div className="text-xs font-medium text-stone-500">Data Structure</div>
            <div className="mt-1 text-sm font-semibold text-stone-900">{info.dataStructure}</div>
          </div>
          <div>
            <div className="text-xs font-medium text-stone-500">Time Complexity</div>
            <div className="mt-1 font-mono text-sm font-semibold text-amber-800">
              {info.timeComplexity}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-stone-500">Space Complexity</div>
            <div className="mt-1 font-mono text-sm font-semibold text-stone-900">
              {info.spaceComplexity}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-stone-500">Terrain Weights</div>
            <div className="mt-1 text-sm font-semibold text-stone-900">{info.weightedSupport}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-amber-100">
          <div>
            <h4 className="text-sm font-semibold text-stone-900 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              Strengths
            </h4>
            <ul className="space-y-2 text-sm text-stone-700">
              {info.advantages.map((adv) => (
                <li key={adv} className="flex items-start gap-2">
                  <span className="text-emerald-600 font-bold">+</span>
                  <span>{adv}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-stone-900 mb-3 flex items-center gap-2">
              <MinusCircle className="w-4 h-4 text-amber-700 shrink-0" />
              Limitations
            </h4>
            <ul className="space-y-2 text-sm text-stone-700">
              {info.limitations.map((lim) => (
                <li key={lim} className="flex items-start gap-2">
                  <span className="text-amber-700 font-bold">−</span>
                  <span>{lim}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-stone-900 mb-3">Real-World Uses</h4>
            <ul className="space-y-2 text-sm text-stone-700 list-disc pl-5">
              {info.applications.map((app) => (
                <li key={app}>{app}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
