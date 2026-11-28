# Path-Finding Visualizer

An interactive web application that demonstrates how different pathfinding algorithms explore a grid, navigate obstacles, and discover paths between two points.

## About the Project

Path-Finding Visualizer is a web development and Data Structures & Algorithms project designed to make graph traversal and shortest-path algorithms easier to understand through interactive visualizations.

Users can create obstacles, select a starting point and destination, execute different pathfinding algorithms, and observe how each algorithm explores the grid to find a route.

The application also provides algorithm comparisons, maze generation, performance statistics, and educational explanations to help users understand the working principles and differences between pathfinding techniques.

## Project Objectives

- Understand graph traversal and pathfinding algorithms.
- Visualize how algorithms explore nodes and navigate obstacles.
- Compare different shortest-path techniques.
- Understand algorithm efficiency and complexity.
- Demonstrate practical applications of Data Structures and Algorithms.
- Combine theoretical algorithm concepts with interactive web development.

## Website Pages

### 1. Home Page
- Introduction to the Path-Finding Visualizer.
- Overview of the project.
- Introduction to pathfinding concepts.
- Overview of supported algorithms.
- Navigation to the visualizer.

### 2. Pathfinding Visualizer
- Interactive grid environment.
- Starting and destination node selection.
- Obstacle creation and removal.
- Algorithm selection and execution.
- Step-by-step exploration visualization.
- Animation speed control.
- Final path visualization.

### 3. Algorithms Explorer
Provides information about the supported algorithms:

- Breadth-First Search (BFS)
- Depth-First Search (DFS)
- Dijkstra's Algorithm
- A* Search Algorithm
- Greedy Best-First Search
- Bidirectional Breadth-First Search

Each algorithm includes its working principle, data structures, time complexity, space complexity, advantages, limitations, and shortest-path guarantee.

### 4. Algorithm Comparison
- Compare multiple algorithms.
- Analyze the number of visited nodes.
- Compare execution time.
- Compare discovered path lengths.
- Examine shortest-path guarantees.
- Display comparison tables and performance charts.

### 5. Maze Generator
- Random obstacle generation.
- Recursive Division maze generation.
- Randomized Prim's Algorithm.
- Different maze configurations.
- Test algorithms on generated mazes.

### 6. Learning Center
- Introduction to graph theory.
- Understanding nodes and edges.
- Graph traversal concepts.
- Shortest-path algorithms.
- Step-by-step algorithm explanations.
- Time and space complexity.
- Practical applications of pathfinding.

### 7. About Project
- Project background.
- Development objectives.
- Technologies used.
- Project features.
- Developer information.
- Source code repository.

## Algorithms Implemented

| Algorithm | Approach | Shortest Path Guarantee |
|---|---|---|
| BFS | Uninformed Search | Yes, for equal-cost edges |
| DFS | Uninformed Search | No |
| Dijkstra | Weighted Shortest Path | Yes, for non-negative edge weights |
| A* | Heuristic Search | Yes, with an admissible heuristic |
| Greedy Best-First | Heuristic Search | No |
| Bidirectional BFS | Bidirectional Search | Yes, for equal-cost edges |

## Key Features

- Interactive grid manipulation.
- Multiple pathfinding algorithms.
- Animated algorithm execution.
- Dynamic obstacle placement.
- Starting and destination node customization.
- Random maze generation.
- Algorithm performance comparison.
- Execution statistics.
- Educational algorithm explanations.
- Responsive application functionality.

## Technology Stack

**Frontend**
- React.js
- Vite
- JavaScript (ES6+)
- HTML5
- CSS3

**Development Concepts**
- Data Structures and Algorithms
- Graph Theory
- Graph Traversal
- Shortest-Path Algorithms
- Search Algorithms
- Algorithm Analysis
- Interactive Data Visualization

## Project Structure

```text
Path-Finding-Visualizer/
│
├── public/
│
├── src/
│   ├── components/
│   ├── pages/
│   ├── algorithms/
│   ├── utils/
│   ├── hooks/
│   ├── styles/
│   ├── App.jsx
│   └── main.jsx
│
├── package.json
├── index.html
└── README.md
```

## Installation and Execution

### Prerequisites

- Node.js
- npm
- Code editor such as Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone YOUR_REPOSITORY_URL
```

### Step 2: Navigate to the Project

```bash
cd Path-Finding-Visualizer
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Start the Development Server

```bash
npm run dev
```

Open the local development URL displayed in the terminal.

### Step 5: Build for Production

```bash
npm run build
```

## Expected Outcome

The completed application will provide an interactive environment for understanding, executing, and comparing different pathfinding algorithms.

It will demonstrate how different algorithms approach the same problem, how obstacles influence their search behavior, and how their performance differs based on the selected grid configuration.

## Future Enhancements

- Additional graph traversal algorithms.
- Weighted terrain and variable movement costs.
- Diagonal movement support.
- More maze-generation techniques.
- Advanced algorithm benchmarking.
- Custom grid configurations.
- Interactive algorithm tutorials.
- Additional performance analytics.

## Project Category

**Web Development + Data Structures and Algorithms (DSA)**

**Project Type:** Interactive Educational Web Application

**Primary Domain:** Algorithm Visualization and Graph Pathfinding
