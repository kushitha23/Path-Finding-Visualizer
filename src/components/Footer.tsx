import React from 'react';
import { ArrowUpRight, Compass } from 'lucide-react';
import { PageId } from '../types/pathfinding';

interface FooterProps {
  onNavigate: (page: PageId) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="relative overflow-hidden bg-stone-900 text-stone-300 mt-auto border-t border-amber-900/40">
      {/* Subtle warm golden coordinate dot pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(251, 191, 36, 0.35) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />

      <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          {/* Left Column: Wordmark + Description */}
          <div className="md:col-span-5 space-y-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="font-display text-2xl font-bold tracking-tight text-amber-50 hover:text-amber-300 transition-colors cursor-pointer"
            >
              PathLab
            </button>
            <p className="text-sm text-stone-400 leading-relaxed max-w-sm">
              An interactive visual playground for exploring how graph search algorithms think,
              step by step—clear enough for young learners and accurate for engineers.
            </p>
          </div>

          {/* Middle Columns: Organized Navigation */}
          <div className="md:col-span-4 grid grid-cols-2 gap-8">
            <div className="space-y-3">
              <h2 className="text-xs font-semibold text-amber-200 tracking-wide">
                Interactive Tools
              </h2>
              <ul className="space-y-2.5 text-sm">
                {(
                  [
                    ['visualizer', 'Pathfinding Visualizer'],
                    ['compare', 'Algorithm Comparison'],
                    ['mazes', 'Maze Generator'],
                  ] as Array<[PageId, string]>
                ).map(([pageId, label]) => (
                  <li key={pageId}>
                    <button
                      type="button"
                      onClick={() => onNavigate(pageId)}
                      className="text-stone-300 hover:text-amber-200 hover:underline underline-offset-4 transition-colors cursor-pointer text-left"
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-xs font-semibold text-amber-200 tracking-wide">
                Explore More
              </h2>
              <ul className="space-y-2.5 text-sm">
                {(
                  [
                    ['home', 'Home Landing'],
                    ['algorithms', 'Algorithms Explorer'],
                    ['scenarios', 'Real-World Scenarios'],
                    ['about', 'About Project'],
                  ] as Array<[PageId, string]>
                ).map(([pageId, label]) => (
                  <li key={pageId}>
                    <button
                      type="button"
                      onClick={() => onNavigate(pageId)}
                      className="text-stone-300 hover:text-amber-200 hover:underline underline-offset-4 transition-colors cursor-pointer text-left"
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Column: Motto & Quick Jump */}
          <div className="md:col-span-3 bg-stone-800/80 border border-amber-400/20 rounded-xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <Compass className="w-4 h-4 shrink-0" />
              <span>Ready to Explore?</span>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">
              &ldquo;Every maze looks impossible from the start, until one curious step shows the
              way through.&rdquo;
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('visualizer')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-stone-900 bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                Launch Visualizer
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('scenarios')}
                className="text-xs font-medium text-amber-200 hover:text-white hover:underline underline-offset-4 cursor-pointer whitespace-nowrap"
              >
                Try Scenarios
              </button>
            </div>
          </div>
        </div>

        {/* Quiet Bottom Line */}
        <div className="pt-6 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-400">
          <span>PathLab · Graph Traversal &amp; Shortest-Path Visualizer</span>
          <span>BFS · DFS · Dijkstra · A* Search · Greedy BFS · Bidirectional BFS</span>
        </div>
      </div>
    </footer>
  );
};
