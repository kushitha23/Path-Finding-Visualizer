import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { createEmptyGrid } from './algorithms/mazes';
import { Breadcrumb } from './components/Breadcrumb';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { AboutPage } from './pages/AboutPage';
import { AlgorithmsExplorerPage } from './pages/AlgorithmsExplorerPage';
import { ComparisonPage } from './pages/ComparisonPage';
import { LandingPage } from './pages/LandingPage';
import { MazeGeneratorPage } from './pages/MazeGeneratorPage';
import { ScenariosPage } from './pages/ScenariosPage';
import { GRID_PRESETS, VisualizerPage } from './pages/VisualizerPage';
import { AlgorithmId, Coord, GridCellData, GridPreset, PageId } from './types/pathfinding';

function defaultEndpoints(rows: number, cols: number): { start: Coord; target: Coord } {
  const midR = Math.floor(rows / 2);
  return {
    start: { row: midR, col: Math.max(1, Math.floor(cols * 0.16)) },
    target: { row: midR, col: Math.min(cols - 2, Math.floor(cols * 0.84)) },
  };
}

const VALID_PAGES: PageId[] = [
  'home',
  'visualizer',
  'algorithms',
  'compare',
  'mazes',
  'scenarios',
  'about',
];

function getInitialPageFromHash(): PageId {
  const raw = window.location.hash.replace(/^#\/?/, '') as PageId;
  return VALID_PAGES.includes(raw) ? raw : 'home';
}

export default function App() {
  const [activePage, setActivePage] = useState<PageId>(getInitialPageFromHash);

  // Shared grid state across Visualizer, Comparison, and Maze Generator
  const [presetId, setPresetId] = useState<GridPreset['id']>('standard');
  const initialPreset = GRID_PRESETS[1];
  const [grid, setGrid] = useState<GridCellData[][]>(() =>
    createEmptyGrid(initialPreset.rows, initialPreset.cols)
  );
  const [start, setStart] = useState<Coord>(
    () => defaultEndpoints(initialPreset.rows, initialPreset.cols).start
  );
  const [target, setTarget] = useState<Coord>(
    () => defaultEndpoints(initialPreset.rows, initialPreset.cols).target
  );
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<AlgorithmId>('astar');
  const [allowDiagonal, setAllowDiagonal] = useState(false);
  const [speedMs, setSpeedMs] = useState(18);
  const [autoRunTrigger, setAutoRunTrigger] = useState(0);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(getInitialPageFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((page: PageId) => {
    setActivePage(page);
    const nextHash = page === 'home' ? '#/' : `#/${page}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleChangePreset = useCallback((nextId: GridPreset['id']) => {
    const preset = GRID_PRESETS.find((p) => p.id === nextId) ?? GRID_PRESETS[1];
    const endpoints = defaultEndpoints(preset.rows, preset.cols);
    setPresetId(nextId);
    setStart(endpoints.start);
    setTarget(endpoints.target);
    setGrid(createEmptyGrid(preset.rows, preset.cols));
  }, []);

  const handleInspectAndRunInVisualizer = useCallback(
    (algoId: AlgorithmId) => {
      setSelectedAlgorithm(algoId);
      setAutoRunTrigger((c) => c + 1);
      navigateTo('visualizer');
    },
    [navigateTo]
  );

  const handleLoadScenarioInVisualizer = useCallback(
    (
      scenarioGrid: GridCellData[][],
      scenarioStart: Coord,
      scenarioTarget: Coord,
      recommendedAlgo: AlgorithmId
    ) => {
      setGrid(scenarioGrid);
      setStart(scenarioStart);
      setTarget(scenarioTarget);
      setSelectedAlgorithm(recommendedAlgo);
      setAutoRunTrigger((c) => c + 1);
      navigateTo('visualizer');
    },
    [navigateTo]
  );

  return (
    <div
      className="min-h-screen flex flex-col text-stone-900"
      style={{
        background:
          'linear-gradient(180deg, #FFFDF7 0%, #FEF9E7 48%, #FDF6DD 100%)',
      }}
    >
      <Header activePage={activePage} onNavigate={navigateTo} />
      <Breadcrumb
        activePage={activePage}
        selectedAlgorithm={selectedAlgorithm}
        onNavigate={navigateTo}
      />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-7">
        <AnimatePresence mode="wait">
          <motion.div
            key={activePage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {activePage === 'home' && <LandingPage onNavigate={navigateTo} />}

            {activePage === 'visualizer' && (
              <VisualizerPage
                grid={grid}
                setGrid={setGrid}
                start={start}
                setStart={setStart}
                target={target}
                setTarget={setTarget}
                presetId={presetId}
                onChangePreset={handleChangePreset}
                selectedAlgorithm={selectedAlgorithm}
                setSelectedAlgorithm={setSelectedAlgorithm}
                allowDiagonal={allowDiagonal}
                setAllowDiagonal={setAllowDiagonal}
                speedMs={speedMs}
                setSpeedMs={setSpeedMs}
                autoRunTrigger={autoRunTrigger}
                onNavigate={navigateTo}
              />
            )}

            {activePage === 'algorithms' && (
              <AlgorithmsExplorerPage
                selectedAlgorithm={selectedAlgorithm}
                onSelectAlgorithm={setSelectedAlgorithm}
                onTryInVisualizer={handleInspectAndRunInVisualizer}
              />
            )}

            {activePage === 'compare' && (
              <ComparisonPage
                grid={grid}
                setGrid={setGrid}
                start={start}
                target={target}
                allowDiagonal={allowDiagonal}
                speedMs={speedMs}
                onInspectInVisualizer={handleInspectAndRunInVisualizer}
              />
            )}

            {activePage === 'mazes' && (
              <MazeGeneratorPage
                grid={grid}
                setGrid={setGrid}
                start={start}
                target={target}
                onNavigate={navigateTo}
              />
            )}

            {activePage === 'scenarios' && (
              <ScenariosPage onLoadScenarioInVisualizer={handleLoadScenarioInVisualizer} />
            )}

            {activePage === 'about' && <AboutPage onNavigate={navigateTo} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onNavigate={navigateTo} />
    </div>
  );
}
