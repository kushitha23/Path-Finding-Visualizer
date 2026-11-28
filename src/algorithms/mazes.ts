import { Coord, GridCellData, MazeId } from '../types/pathfinding';
import { coordsEqual } from './pathfinding';

export function createEmptyGrid(rows: number, cols: number): GridCellData[][] {
  const grid: GridCellData[][] = [];
  for (let r = 0; r < rows; r++) {
    const row: GridCellData[] = [];
    for (let c = 0; c < cols; c++) {
      row.push({ row: r, col: c, isWall: false, weight: 1 });
    }
    grid.push(row);
  }
  return grid;
}

function clearEndpoints(grid: GridCellData[][], start: Coord, target: Coord): void {
  grid[start.row][start.col].isWall = false;
  grid[start.row][start.col].weight = 1;
  grid[target.row][target.col].isWall = false;
  grid[target.row][target.col].weight = 1;
}

function ensureNeighborsOpen(grid: GridCellData[][], pos: Coord): void {
  const rows = grid.length;
  const cols = grid[0].length;
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  let hasOpen = false;
  for (const [dr, dc] of dirs) {
    const nr = pos.row + dr;
    const nc = pos.col + dc;
    if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && !grid[nr][nc].isWall) {
      hasOpen = true;
      break;
    }
  }
  if (!hasOpen) {
    for (const [dr, dc] of dirs) {
      const nr = pos.row + dr;
      const nc = pos.col + dc;
      if (nr > 0 && nr < rows - 1 && nc > 0 && nc < cols - 1) {
        grid[nr][nc].isWall = false;
        break;
      }
    }
  }
}

export function generateMazeGrid(
  mazeId: MazeId,
  rows: number,
  cols: number,
  start: Coord,
  target: Coord
): GridCellData[][] {
  const grid = createEmptyGrid(rows, cols);

  if (mazeId === 'random-walls') {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (coordsEqual({ row: r, col: c }, start) || coordsEqual({ row: r, col: c }, target)) {
          continue;
        }
        if (Math.random() < 0.28) {
          grid[r][c].isWall = true;
        }
      }
    }
    clearEndpoints(grid, start, target);
    return grid;
  }

  if (mazeId === 'weighted-terrain') {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (coordsEqual({ row: r, col: c }, start) || coordsEqual({ row: r, col: c }, target)) {
          continue;
        }
        const roll = Math.random();
        if (roll < 0.14) {
          grid[r][c].isWall = true;
        } else if (roll < 0.48) {
          grid[r][c].weight = 5;
        }
      }
    }
    clearEndpoints(grid, start, target);
    return grid;
  }

  if (mazeId === 'concave-trap') {
    // Creates a dramatic U-shaped concave barrier between start and target
    // plus subtle secondary pockets to contrast Greedy BFS vs A* / Dijkstra.
    const midRow = Math.floor(rows / 2);
    const midCol = Math.floor(cols / 2);
    const trapHeight = Math.max(4, Math.floor(rows * 0.62));
    const topR = Math.max(1, midRow - Math.floor(trapHeight / 2));
    const botR = Math.min(rows - 2, topR + trapHeight);
    const rightWallC = Math.min(cols - 4, midCol + 3);
    const leftArmC = Math.max(2, midCol - 5);

    for (let r = topR; r <= botR; r++) {
      grid[r][rightWallC].isWall = true;
    }
    for (let c = leftArmC; c <= rightWallC; c++) {
      grid[topR][c].isWall = true;
      grid[botR][c].isWall = true;
    }

    // Secondary baffle near right quarter
    const baffleC = Math.min(cols - 3, rightWallC + 5);
    if (baffleC < cols - 2) {
      for (let r = 1; r < rows - 3; r++) {
        if (r !== midRow) {
          grid[r][baffleC].isWall = true;
        }
      }
      // Leave top & bottom passages open, block middle to force routing
      grid[midRow][baffleC].isWall = true;
      grid[Math.max(1, topR - 1)][baffleC].isWall = false;
      grid[Math.min(rows - 2, botR + 1)][baffleC].isWall = false;
    }

    clearEndpoints(grid, start, target);
    return grid;
  }

  if (mazeId === 'recursive-division') {
    // Border walls
    for (let r = 0; r < rows; r++) {
      grid[r][0].isWall = true;
      grid[r][cols - 1].isWall = true;
    }
    for (let c = 0; c < cols; c++) {
      grid[0][c].isWall = true;
      grid[rows - 1][c].isWall = true;
    }

    const divide = (minR: number, maxR: number, minC: number, maxC: number) => {
      const height = maxR - minR + 1;
      const width = maxC - minC + 1;
      if (height < 3 || width < 3) return;

      const horizontal = height > width ? true : width > height ? false : Math.random() < 0.5;

      if (horizontal) {
        const possibleRows: number[] = [];
        for (let r = minR + 1; r <= maxR - 1; r++) {
          if (r % 2 === 0) possibleRows.push(r);
        }
        if (possibleRows.length === 0) return;
        const wallRow = possibleRows[Math.floor(Math.random() * possibleRows.length)];

        const possibleCols: number[] = [];
        for (let c = minC; c <= maxC; c++) {
          if (c % 2 === 1) possibleCols.push(c);
        }
        const passageCol =
          possibleCols.length > 0
            ? possibleCols[Math.floor(Math.random() * possibleCols.length)]
            : minC + Math.floor(Math.random() * width);

        for (let c = minC; c <= maxC; c++) {
          if (c !== passageCol) {
            grid[wallRow][c].isWall = true;
          }
        }

        divide(minR, wallRow - 1, minC, maxC);
        divide(wallRow + 1, maxR, minC, maxC);
      } else {
        const possibleCols: number[] = [];
        for (let c = minC + 1; c <= maxC - 1; c++) {
          if (c % 2 === 0) possibleCols.push(c);
        }
        if (possibleCols.length === 0) return;
        const wallCol = possibleCols[Math.floor(Math.random() * possibleCols.length)];

        const possibleRows: number[] = [];
        for (let r = minR; r <= maxR; r++) {
          if (r % 2 === 1) possibleRows.push(r);
        }
        const passageRow =
          possibleRows.length > 0
            ? possibleRows[Math.floor(Math.random() * possibleRows.length)]
            : minR + Math.floor(Math.random() * height);

        for (let r = minR; r <= maxR; r++) {
          if (r !== passageRow) {
            grid[r][wallCol].isWall = true;
          }
        }

        divide(minR, maxR, minC, wallCol - 1);
        divide(minR, maxR, wallCol + 1, maxC);
      }
    };

    divide(1, rows - 2, 1, cols - 2);
    clearEndpoints(grid, start, target);
    ensureNeighborsOpen(grid, start);
    ensureNeighborsOpen(grid, target);
    return grid;
  }

  // Randomized Prim's Algorithm
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      grid[r][c].isWall = true;
    }
  }

  const startR = start.row % 2 === 1 ? start.row : Math.max(1, Math.min(rows - 2, start.row + 1));
  const startC = start.col % 2 === 1 ? start.col : Math.max(1, Math.min(cols - 2, start.col + 1));

  grid[startR][startC].isWall = false;
  const frontier: Array<{ r: number; c: number; pr: number; pc: number }> = [];

  const addFrontier = (r: number, c: number) => {
    const jumps = [
      [-2, 0],
      [2, 0],
      [0, -2],
      [0, 2],
    ];
    for (const [dr, dc] of jumps) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr > 0 && nr < rows - 1 && nc > 0 && nc < cols - 1 && grid[nr][nc].isWall) {
        frontier.push({ r: nr, c: nc, pr: r + dr / 2, pc: c + dc / 2 });
      }
    }
  };

  addFrontier(startR, startC);

  while (frontier.length > 0) {
    const idx = Math.floor(Math.random() * frontier.length);
    const { r, c, pr, pc } = frontier[idx];
    frontier[idx] = frontier[frontier.length - 1];
    frontier.pop();

    if (grid[r][c].isWall) {
      grid[r][c].isWall = false;
      grid[pr][pc].isWall = false;
      addFrontier(r, c);
    }
  }

  // Open a couple of extra loops so multiple routes exist for Dijkstra/A* comparison
  const loopCount = Math.floor((rows * cols) / 90);
  for (let i = 0; i < loopCount; i++) {
    const rr = 1 + Math.floor(Math.random() * (rows - 2));
    const rc = 1 + Math.floor(Math.random() * (cols - 2));
    grid[rr][rc].isWall = false;
  }

  clearEndpoints(grid, start, target);
  ensureNeighborsOpen(grid, start);
  ensureNeighborsOpen(grid, target);
  return grid;
}
