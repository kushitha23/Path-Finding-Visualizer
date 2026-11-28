import React from 'react';
import { ArrowRight, CheckCircle2, Code2, Cpu, Layers } from 'lucide-react';
import { PageId } from '../types/pathfinding';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-8 pb-12">
      <section className="bg-white border border-amber-200/80 rounded-xl p-6 sm:p-10 space-y-6">
        <div className="space-y-2 max-w-3xl">
          <div className="text-xs font-semibold text-amber-800">About PathLab</div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
            Making Graph Theory &amp; Shortest-Path Algorithms Tangible
          </h1>
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
            PathLab was designed so that anyone—from an eight-year-old curious about how mazes get
            solved to a computer science student studying complexity—can see exactly how graph
            search algorithms explore space, weigh trade-offs, and discover optimal routes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-amber-100">
          <div className="space-y-2">
            <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-amber-50 border border-amber-200 text-amber-800">
              <Cpu className="w-4 h-4" />
            </div>
            <h2 className="font-display text-base font-bold text-stone-900">
              Pure Decoupled Engine
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Every pathfinding and maze algorithm runs cleanly in pure TypeScript modules separated
              from React rendering, emitting deterministic step traces for forward/backward
              scrubbing.
            </p>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700">
              <Layers className="w-4 h-4" />
            </div>
            <h2 className="font-display text-base font-bold text-stone-900">
              Shared Multi-Page Workspace
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Mazes built in the Maze Generator and Scenarios carry seamlessly into the Pathfinding
              Visualizer and Algorithm Comparison race without losing walls, terrain weights, or
              endpoints.
            </p>
          </div>

          <div className="space-y-2">
            <div className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-orange-50 border border-orange-200 text-orange-700">
              <Code2 className="w-4 h-4" />
            </div>
            <h2 className="font-display text-base font-bold text-stone-900">
              Real Data Structures
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Powered by an O(1) head-pointer FIFO Queue for BFS and Bidirectional BFS, a LIFO Stack
              for DFS, and a custom Binary Min-Heap Priority Queue for Dijkstra, A*, and Greedy
              Best-First Search.
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-amber-200/80 rounded-xl p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-xl font-bold text-stone-900">
            Implemented Capabilities
          </h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-stone-700">
            {[
              'Interactive wall & 5× weighted terrain painting',
              'Draggable Start & Destination endpoints',
              'BFS, DFS, Dijkstra, A*, Greedy & Bidirectional BFS',
              'Recursive Division & Randomized Prim’s mazes',
              'Step-by-step forward & backward scrubbing',
              'Side-by-side 4-algorithm synchronized race',
              '4-way Manhattan & 8-way Octile diagonal modes',
              'Edge-case handling (unreachable, adjacent, empty)',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 bg-white border border-amber-200/80 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-2">
            <h2 className="font-display text-xl font-bold text-stone-900">Technology Stack</h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Built with React, TypeScript, Vite, Tailwind CSS, Lucide Icons, and Motion for smooth
              step animations and multi-page navigation.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate('visualizer')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-lg transition-colors cursor-pointer"
            >
              Open Visualizer
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('scenarios')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-stone-700 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 rounded-lg transition-colors cursor-pointer"
            >
              Explore Scenarios
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
