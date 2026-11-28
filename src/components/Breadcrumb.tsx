import React from 'react';
import { ArrowLeft, ChevronRight, Home } from 'lucide-react';
import { ALGORITHM_CATALOG } from '../algorithms/algorithmCatalog';
import { AlgorithmId, PageId } from '../types/pathfinding';

interface BreadcrumbProps {
  activePage: PageId;
  selectedAlgorithm: AlgorithmId;
  onNavigate: (page: PageId) => void;
}

const PAGE_LABELS: Record<Exclude<PageId, 'home'>, { title: string; hint: string }> = {
  visualizer: {
    title: 'Pathfinding Visualizer',
    hint: 'Interactive Grid Sandbox',
  },
  algorithms: {
    title: 'Algorithms Explorer',
    hint: 'Meet All 6 Explorers',
  },
  compare: {
    title: 'Algorithm Comparison',
    hint: 'Side-by-Side Race',
  },
  mazes: {
    title: 'Maze Generator',
    hint: 'Build Custom Mazes',
  },
  scenarios: {
    title: 'Real-World Scenarios',
    hint: 'Everyday Pathfinding Missions',
  },
  about: {
    title: 'About Project',
    hint: 'Architecture & Goals',
  },
};

export const Breadcrumb: React.FC<BreadcrumbProps> = ({
  activePage,
  selectedAlgorithm,
  onNavigate,
}) => {
  if (activePage === 'home') {
    return null;
  }

  const pageMeta = PAGE_LABELS[activePage];
  const showAlgoSubCrumb = activePage === 'algorithms' || activePage === 'visualizer';
  const algoName = ALGORITHM_CATALOG[selectedAlgorithm].shortName;

  return (
    <div className="bg-[#FFFDF7]/85 border-b border-amber-200/70">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
        <nav aria-label="Breadcrumb" className="min-w-0">
          <ol className="flex items-center gap-1.5 text-xs sm:text-[13px] text-stone-500 overflow-x-auto whitespace-nowrap">
            <li className="flex items-center shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="inline-flex items-center gap-1.5 text-stone-600 hover:text-amber-800 transition-colors cursor-pointer font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 rounded"
              >
                <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Home</span>
              </button>
            </li>

            <li aria-hidden="true" className="text-stone-400 shrink-0">
              <ChevronRight className="w-3.5 h-3.5" />
            </li>

            <li className="flex items-center shrink-0">
              {showAlgoSubCrumb ? (
                <button
                  type="button"
                  onClick={() => onNavigate(activePage)}
                  className="text-stone-700 hover:text-amber-800 font-medium transition-colors cursor-pointer"
                >
                  {pageMeta.title}
                </button>
              ) : (
                <span aria-current="page" className="font-semibold text-stone-900">
                  {pageMeta.title}
                </span>
              )}
            </li>

            {showAlgoSubCrumb && (
              <>
                <li aria-hidden="true" className="text-stone-400 shrink-0">
                  <ChevronRight className="w-3.5 h-3.5" />
                </li>
                <li aria-current="page" className="font-semibold text-amber-800 shrink-0">
                  {algoName}
                </li>
              </>
            )}
          </ol>
        </nav>

        <div className="hidden sm:flex items-center gap-4 shrink-0 text-xs text-stone-500">
          <span>{pageMeta.hint}</span>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1 font-medium text-stone-600 hover:text-stone-900 transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3 h-3" />
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
};
