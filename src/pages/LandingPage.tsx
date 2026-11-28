import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Compass,
  GitCompare,
  Grid3X3,
  Info,
  Map,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { HeroPathCanvas } from '../components/HeroPathCanvas';
import { PageId } from '../types/pathfinding';

interface LandingPageProps {
  onNavigate: (page: PageId) => void;
}

const DESTINATION_CARDS: Array<{
  page: PageId;
  title: string;
  kidTag: string;
  description: string;
  icon: React.ReactNode;
}> = [
  {
    page: 'visualizer',
    title: 'Pathfinding Visualizer',
    kidTag: 'Interactive Grid Sandbox',
    description:
      'Draw walls and muddy 5× tiles, move Start and Goal, and watch explorers find the way step by step.',
    icon: <Grid3X3 className="w-5 h-5 text-amber-700" />,
  },
  {
    page: 'algorithms',
    title: 'Algorithms Explorer',
    kidTag: 'Meet All 6 Explorers',
    description:
      'Learn how BFS, DFS, Dijkstra, A*, Greedy, and Bidirectional BFS think—with simple stories and live mini-demos.',
    icon: <Compass className="w-5 h-5 text-emerald-700" />,
  },
  {
    page: 'compare',
    title: 'Algorithm Comparison',
    kidTag: 'Side-by-Side Race',
    description:
      'Race up to four explorers on the exact same maze at once and compare who checks fewer tiles and finds the cheapest path.',
    icon: <GitCompare className="w-5 h-5 text-orange-700" />,
  },
  {
    page: 'mazes',
    title: 'Maze Generator',
    kidTag: 'Build Instant Mazes',
    description:
      'Create twisting corridors, room-splitting mazes, muddy hills, or tricky U-traps, then send them straight to the visualizer.',
    icon: <Wand2 className="w-5 h-5 text-amber-800" />,
  },
  {
    page: 'scenarios',
    title: 'Real-World Scenarios',
    kidTag: 'Everyday Missions',
    description:
      'Watch delivery vans dodge traffic, warehouse robots weave through shelves, and hikers avoid muddy valleys.',
    icon: <Map className="w-5 h-5 text-rose-700" />,
  },
  {
    page: 'about',
    title: 'About Project',
    kidTag: 'Architecture & Craft',
    description:
      'Explore the graph theory, decoupled TypeScript algorithm engine, and engineering behind PathLab.',
    icon: <Info className="w-5 h-5 text-stone-700" />,
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-16 pb-12">
      {/* Hero Section with Warm Sunlit Cream-Gold Backdrop & Live Interactive Canvas */}
      <section
        className="relative overflow-hidden rounded-2xl border border-amber-200/80 px-6 py-10 sm:px-10 sm:py-14 lg:px-12 lg:py-16"
        style={{
          background:
            'linear-gradient(135deg, #FFFFFF 0%, #FFFBEB 52%, #FEF3C7 100%)',
        }}
      >
        {/* Subtle warm architectural dot pattern */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(217, 119, 6, 0.22) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Hero Copy */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-800">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>Interactive Pathfinding &amp; Graph Discovery</span>
            </div>

            <div className="space-y-4">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-bold tracking-tight text-stone-900 leading-[1.08] text-balance">
                PathLab
              </h1>
              <p className="text-base sm:text-lg text-stone-700 leading-relaxed max-w-xl">
                Watch how computer explorers think, step by step. Draw your own walls, generate
                mazes, and race smart search algorithms to see who finds the treasure fastest.
              </p>
            </div>

            {/* Prominent Quotation */}
            <blockquote className="bg-white/85 border border-amber-200/90 rounded-xl p-5 space-y-2 max-w-xl shadow-2xs">
              <p className="font-display text-base sm:text-lg font-medium text-stone-800 leading-snug">
                &ldquo;Every maze looks impossible from the start, until one curious step shows
                the way through.&rdquo;
              </p>
              <footer className="text-xs text-stone-500">
                Built for curious minds, students, and engineers alike
              </footer>
            </blockquote>

            {/* Primary CTA */}
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onNavigate('visualizer')}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-base font-semibold text-white bg-amber-700 hover:bg-amber-800 active:bg-amber-900 rounded-xl shadow-xs transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700"
              >
                Let&apos;s Get Started
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          {/* Right Hero Visual: Live Interactive Animated Pathfinding Preview */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <HeroPathCanvas />
          </motion.div>
        </div>
      </section>

      {/* Plain-English Explorer Guide */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-stone-900">
              Explore Every Room in PathLab
            </h2>
            <p className="text-sm sm:text-base text-stone-600">
              Each section focuses on one clear activity—start by drawing on the grid, or explore
              real-world scenarios.
            </p>
          </div>
          <span className="text-xs text-stone-500 whitespace-nowrap shrink-0">
            6 interactive spaces · Shared grid state
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {DESTINATION_CARDS.map((card, index) => (
            <motion.button
              key={card.page}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] }}
              onClick={() => onNavigate(card.page)}
              className="group text-left bg-white border border-amber-200/80 hover:border-amber-400 rounded-xl p-6 transition-all hover:shadow-sm flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-amber-50 border border-amber-200/80 group-hover:border-amber-300 group-hover:bg-amber-100/70 transition-colors">
                    {card.icon}
                  </span>
                  <span className="text-xs text-stone-500 font-medium">{card.kidTag}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-stone-900 group-hover:text-amber-800 transition-colors">
                  {card.title}
                </h3>
                <p className="text-sm text-stone-600 leading-relaxed">{card.description}</p>
              </div>

              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 group-hover:translate-x-0.5 transition-transform">
                Open {card.title}
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </motion.button>
          ))}
        </div>
      </section>
    </div>
  );
};
