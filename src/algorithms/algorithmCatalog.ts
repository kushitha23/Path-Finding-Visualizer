import type { AlgorithmId, AlgorithmInfo } from '../types/pathfinding';

export const ALGORITHM_CATALOG: Record<AlgorithmId, AlgorithmInfo> = {
  bfs: {
    id: 'bfs',
    name: 'Breadth-First Search',
    shortName: 'BFS',
    kidTitle: 'The Pond Ripple Explorer',
    kidAnalogy:
      'Imagine dropping a pebble into a calm pond. Water ripples spread out in neat rings—first 1 step away, then 2 steps away, then 3. The very first ripple to touch the treasure shows the shortest way!',
    kidSteps: [
      'Start at Home and check every tile 1 step away.',
      'Next, check all tiles 2 steps away, then 3 steps away.',
      'Stop the moment a ripple touches the Destination!',
    ],
    category: 'Uninformed',
    dataStructure: 'FIFO Queue (First-In, First-Out)',
    weightedSupport: 'Unweighted only (ignores edge weights)',
    shortestPathGuarantee: true,
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    workingPrinciple:
      'Explores the graph level by level outward from the start node like concentric ripples. Every node at distance k is visited before any node at distance k + 1, ensuring the first time the destination is reached on an unweighted grid, the discovered path has the fewest steps.',
    advantages: [
      'Guaranteed shortest path in unweighted graphs and uniform grids.',
      'Complete algorithm: always finds a path if one exists in finite graphs.',
      'Simple, predictable wave-front expansion without heuristic tuning.',
    ],
    limitations: [
      'Ignores edge weights; cannot guarantee minimum cost on weighted terrain.',
      'Explores uniformly in all directions, visiting many irrelevant nodes away from the target.',
      'Higher memory footprint than DFS because it stores the entire frontier layer.',
    ],
    applications: [
      'Shortest hop routing in unweighted computer networks',
      'Social network degrees of separation (e.g., mutual connections)',
      'Peer-to-peer broadcasting and web crawler indexing by depth',
    ],
  },
  dfs: {
    id: 'dfs',
    name: 'Depth-First Search',
    shortName: 'DFS',
    kidTitle: 'The Tunnel Adventurer',
    kidAnalogy:
      'Imagine walking into a dark cave maze with a piece of chalk. You always pick one tunnel and keep walking forward until you hit a wall, then you back up to the last fork and try a different tunnel.',
    kidSteps: [
      'Pick one direction and keep going forward as far as you can.',
      'If you hit a dead end, back up to the last open turn.',
      'Keep exploring tunnels until you bump into the Destination.',
    ],
    category: 'Uninformed',
    dataStructure: 'LIFO Stack (Last-In, First-Out)',
    weightedSupport: 'Unweighted (ignores edge weights)',
    shortestPathGuarantee: false,
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    workingPrinciple:
      'Plunges as deep as possible along a single branch before backtracking when hitting a dead end or visited cell. Because it commits to one direction via a LIFO stack rather than expanding by distance, it often snakes across the grid in long, non-optimal paths.',
    advantages: [
      'Low memory usage on deep trees or narrow corridors compared to BFS.',
      'Naturally suited for topological sorting, cycle detection, and maze generation.',
      'Can find a solution quickly if the target happens to lie along the initial branch.',
    ],
    limitations: [
      'Does NOT guarantee the shortest path; paths are often circuitous.',
      'Can explore vast empty regions in the wrong direction before backtracking.',
      'Sensitive to neighbor ordering (e.g., Up, Right, Down, Left).',
    ],
    applications: [
      'Maze generation and solving puzzles with single-corridor backtracking',
      'Cycle detection and strongly connected components in compilers',
      'Dependency resolution and topological sorting',
    ],
  },
  dijkstra: {
    id: 'dijkstra',
    name: "Dijkstra's Algorithm",
    shortName: 'Dijkstra',
    kidTitle: 'The Careful Backpacker',
    kidAnalogy:
      'Walking on smooth grass costs 1 energy point, but walking through sticky mud costs 5 energy points! The Careful Backpacker always counts energy spent so far and explores the easiest path first.',
    kidSteps: [
      'Write down how much energy it takes to reach each nearby tile.',
      'Always pick the unvisited tile with the lowest total energy so far.',
      'Update neighbors if you discover an easier shortcut around mud!',
    ],
    category: 'Uninformed',
    dataStructure: 'Binary Min-Heap (Priority Queue ordered by g)',
    weightedSupport: 'Weighted & Unweighted (non-negative weights)',
    shortestPathGuarantee: true,
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    workingPrinciple:
      'Maintains the lowest known cumulative cost g(n) from the start node to every cell. At each step, a Min-Heap pops the unvisited node with the smallest g(n) and relaxes its neighbors. When weighted terrain (cost 5) is present, Dijkstra naturally routes around costly zones when a detour is cheaper.',
    advantages: [
      'Guaranteed minimum-cost shortest path on both unweighted and weighted graphs.',
      'Forms the mathematical foundation for A* and many network routing protocols.',
      'Computes shortest paths from the source to all reachable nodes simultaneously.',
    ],
    limitations: [
      'Lacks directional guidance toward the target; expands radially like BFS on uniform grids.',
      'Slower heap operations (log V) make it slightly heavier than BFS on unweighted grids.',
      'Fails if negative edge weights exist (requires Bellman-Ford instead).',
    ],
    applications: [
      'OSPF (Open Shortest Path First) internet packet routing',
      'Road network navigation with variable travel-time weights',
      'Robotics cost-map traversal across varied terrain difficulty',
    ],
  },
  astar: {
    id: 'astar',
    name: 'A* Search',
    shortName: 'A* Search',
    kidTitle: 'The Smart Compass Explorer',
    kidAnalogy:
      'Like the Careful Backpacker, it counts steps already walked—but it also holds a magic compass pointing toward the treasure! By adding steps walked + estimated steps left, it heads right toward the goal without wasting turns.',
    kidSteps: [
      'Track g = cost walked so far, and h = estimated distance left to Goal.',
      'Add them together (f = g + h) and always step on the smallest total.',
      'Reaches the Destination fast while still guaranteeing the best route!',
    ],
    category: 'Informed (Heuristic)',
    dataStructure: 'Binary Min-Heap (Priority Queue ordered by f = g + h)',
    weightedSupport: 'Weighted & Unweighted (with admissible heuristic)',
    shortestPathGuarantee: true,
    timeComplexity: 'O((V + E) log V) worst-case',
    spaceComplexity: 'O(V)',
    workingPrinciple:
      'Combines Dijkstra’s exact path cost g(n) with an admissible heuristic estimate h(n) (Manhattan or Octile distance to target). By prioritizing f(n) = g(n) + h(n), A* steers expansion directly toward the destination while preserving mathematical optimality.',
    advantages: [
      'Guaranteed optimal shortest path when the heuristic never overestimates true cost.',
      'Visits drastically fewer nodes than Dijkstra or BFS in open and semi-obstructed grids.',
      'Balances true incurred cost with remaining estimated distance.',
    ],
    limitations: [
      'Heuristic quality dictates performance; poor heuristics degrade toward Dijkstra.',
      'Higher memory usage than memory-bounded variants (e.g., IDA*) on huge graphs.',
      'Tie-breaking among equal f-scores affects exploration symmetry.',
    ],
    applications: [
      'Video game NPC navigation and real-time strategy unit pathing',
      'Autonomous vehicle motion planning and drone waypoint routing',
      'GPS turn-by-turn routing engines (often paired with contraction hierarchies)',
    ],
  },
  greedy: {
    id: 'greedy',
    name: 'Greedy Best-First Search',
    shortName: 'Greedy BFS',
    kidTitle: 'The Impatient Sprinter',
    kidAnalogy:
      'This explorer ONLY looks at how close a tile is to the treasure and forgets how far it already ran! On an open field it sprints straight there—but a giant U-shaped wall can trick it into a dead-end pocket.',
    kidSteps: [
      'Check which neighbor looks closest to the Destination right now.',
      'Sprint straight toward it without checking total steps taken.',
      'Fast in open spaces, but can take longer detours around traps.',
    ],
    category: 'Informed (Heuristic)',
    dataStructure: 'Binary Min-Heap (Priority Queue ordered by h only)',
    weightedSupport: 'Heuristic-driven (ignores accumulated cost g)',
    shortestPathGuarantee: false,
    timeComplexity: 'O((V + E) log V) worst-case',
    spaceComplexity: 'O(V)',
    workingPrinciple:
      'Prioritizes whichever frontier node appears closest to the destination using only the heuristic h(n), completely ignoring how far it has already traveled g(n). In open space it sprints straight to the goal, but concave U-shaped traps or weighted terrain easily mislead it into suboptimal paths.',
    advantages: [
      'Extremely fast on open grids or grids with simple convex obstacles.',
      'Expands minimal nodes when the direct line-of-sight is mostly clear.',
      'Useful when speed matters more than guaranteed optimality.',
    ],
    limitations: [
      'Does NOT guarantee the shortest or lowest-cost path.',
      'Gets lured into dead-end concave traps before backing out around obstacles.',
      'Ignores terrain weights, often walking straight through expensive weighted cells.',
    ],
    applications: [
      'Fast approximate pathfinding in time-constrained simulations',
      'Initial upper-bound discovery in anytime search algorithms',
      'Simple heuristic puzzle solvers where any valid solution suffices',
    ],
  },
  bidirectional: {
    id: 'bidirectional',
    name: 'Bidirectional BFS',
    shortName: 'Bidirectional BFS',
    kidTitle: 'Two Friends Meeting Halfway',
    kidAnalogy:
      'Instead of one person searching the whole park, two friends start searching at the same time—one from Home and one from the Treasure! When they bump into each other in the middle, their paths connect!',
    kidSteps: [
      'Send one ripple outward from Start and a second ripple from Destination.',
      'Take turns expanding each ripple one ring at a time.',
      'As soon as the two ripples touch, connect them into the shortest path!',
    ],
    category: 'Bidirectional',
    dataStructure: 'Two FIFO Queues (Forward + Backward Frontiers)',
    weightedSupport: 'Unweighted only',
    shortestPathGuarantee: true,
    timeComplexity: 'O(b^(d/2)) · drastically smaller search area',
    spaceComplexity: 'O(b^(d/2))',
    workingPrinciple:
      'Launches two simultaneous breadth-first searches: one expanding outward from the start node and another expanding outward from the destination. As soon as the two wavefronts collide at a common node, the two halves are stitched into a guaranteed unweighted shortest path.',
    advantages: [
      'Reduces explored area dramatically—two smaller circles cover far less area than one large circle.',
      'Guaranteed shortest path on unweighted graphs.',
      'Often visits 40%–65% fewer nodes than standard single-source BFS.',
    ],
    limitations: [
      'Requires knowing the exact destination node state in advance.',
      'Standard queue-based bidirectional search does not handle weighted terrain without Dijkstra-style meeting bounds.',
      'More complex bookkeeping to synchronize dual parent maps and intersection checks.',
    ],
    applications: [
      'Shortest connection paths in large social graphs (LinkedIn/Facebook degrees)',
      'Word ladder transformations and puzzle state-space search',
      'Unweighted route lookups between known fixed endpoints',
    ],
  },
};

export const ALGORITHM_ORDER: AlgorithmId[] = [
  'astar',
  'dijkstra',
  'bfs',
  'bidirectional',
  'greedy',
  'dfs',
];
