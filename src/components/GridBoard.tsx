import React, { memo, useCallback, useRef, useState } from 'react';
import { Crosshair, Play } from 'lucide-react';
import {
  CellVisualState,
  Coord,
  DrawTool,
  GridCellData,
} from '../types/pathfinding';
import { coordKey, coordsEqual } from '../algorithms/pathfinding';

export interface HoveredCellInfo {
  row: number;
  col: number;
  isWall: boolean;
  weight: number;
  visual?: CellVisualState;
}

interface GridBoardProps {
  grid: GridCellData[][];
  start: Coord;
  target: Coord;
  drawTool: DrawTool;
  cellStates: Map<string, CellVisualState>;
  showOrderNumbers: boolean;
  isInteractiveLocked: boolean;
  compact?: boolean;
  onCellPaint: (row: number, col: number, mode: 'wall' | 'weight' | 'erase') => void;
  onMoveStart: (coord: Coord) => void;
  onMoveTarget: (coord: Coord) => void;
  onHoverCell?: (info: HoveredCellInfo | null) => void;
}

interface CellItemProps {
  row: number;
  col: number;
  isWall: boolean;
  weight: number;
  isStart: boolean;
  isTarget: boolean;
  visual?: CellVisualState;
  showOrderNumbers: boolean;
  compact: boolean;
  onPointerDown: (row: number, col: number, button: number) => void;
  onPointerEnter: (row: number, col: number) => void;
}

const GridCellItem = memo<CellItemProps>(
  ({
    row,
    col,
    isWall,
    weight,
    isStart,
    isTarget,
    visual,
    showOrderNumbers,
    compact,
    onPointerDown,
    onPointerEnter,
  }) => {
    let bgClass = 'bg-white';
    let borderClass = 'border-amber-200/70';
    let animClass = '';

    if (isStart) {
      bgClass = 'bg-emerald-700 text-white';
      borderClass = 'border-emerald-800';
    } else if (isTarget) {
      bgClass = 'bg-rose-600 text-white';
      borderClass = 'border-rose-700';
    } else if (isWall) {
      bgClass = 'bg-stone-800';
      borderClass = 'border-stone-900';
    } else if (visual) {
      switch (visual.status) {
        case 'path':
          bgClass = 'bg-emerald-500';
          borderClass = 'border-emerald-600';
          animClass = 'animate-path-pop';
          break;
        case 'intersection':
          bgClass = 'bg-orange-600 text-white';
          borderClass = 'border-orange-700';
          animClass = 'animate-cell-pop';
          break;
        case 'visited':
          bgClass = 'bg-amber-200/90';
          borderClass = 'border-amber-300/90';
          animClass = 'animate-cell-pop';
          break;
        case 'visited-backward':
          bgClass = 'bg-orange-200/90';
          borderClass = 'border-orange-300/90';
          animClass = 'animate-cell-pop';
          break;
        case 'frontier':
          bgClass = 'bg-amber-100';
          borderClass = 'border-amber-400';
          break;
        case 'frontier-backward':
          bgClass = 'bg-orange-100';
          borderClass = 'border-orange-400';
          break;
        default:
          break;
      }
    } else if (weight > 1) {
      bgClass = 'bg-stone-200/80 weight-pattern';
      borderClass = 'border-stone-300';
    }

    const currentRing = visual?.isCurrent
      ? 'ring-2 ring-inset ring-amber-800 z-10'
      : '';

    const isWeightedOverlay =
      !isStart && !isTarget && !isWall && weight > 1 && visual?.status !== 'path';

    return (
      <div
        role="gridcell"
        aria-label={`Row ${row}, Column ${col}${
          isStart
            ? ', Start Node'
            : isTarget
            ? ', Destination Node'
            : isWall
            ? ', Wall'
            : weight > 1
            ? `, Weight ${weight}`
            : ''
        }`}
        data-row={row}
        data-col={col}
        onPointerDown={(e) => {
          e.preventDefault();
          onPointerDown(row, col, e.button);
        }}
        onPointerEnter={() => onPointerEnter(row, col)}
        className={`relative aspect-square select-none border-[0.5px] flex items-center justify-center transition-colors duration-100 ${bgClass} ${borderClass} ${currentRing} ${animClass} ${
          isWeightedOverlay ? 'weight-pattern' : ''
        }`}
      >
        {isStart && (
          <Play
            className={`${compact ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5'} fill-current`}
            aria-hidden="true"
          />
        )}
        {isTarget && (
          <Crosshair
            className={`${compact ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5'}`}
            aria-hidden="true"
          />
        )}
        {!isStart && !isTarget && !isWall && visual?.status === 'path' && !compact && (
          <span className="w-1.5 h-1.5 rounded-full bg-white/85" aria-hidden="true" />
        )}
        {!isStart &&
          !isTarget &&
          !isWall &&
          showOrderNumbers &&
          !compact &&
          visual?.visitOrder !== undefined &&
          visual.status !== 'path' && (
            <span className="font-mono text-[9px] leading-none font-medium text-stone-800 pointer-events-none">
              {visual.visitOrder}
            </span>
          )}
        {!isStart &&
          !isTarget &&
          !isWall &&
          weight > 1 &&
          !compact &&
          (!showOrderNumbers || !visual?.visitOrder) &&
          visual?.status !== 'path' && (
            <span className="font-mono text-[9px] leading-none font-semibold text-stone-700 pointer-events-none">
              5×
            </span>
          )}
      </div>
    );
  }
);

GridCellItem.displayName = 'GridCellItem';

export const GridBoard: React.FC<GridBoardProps> = ({
  grid,
  start,
  target,
  drawTool,
  cellStates,
  showOrderNumbers,
  isInteractiveLocked,
  compact = false,
  onCellPaint,
  onMoveStart,
  onMoveTarget,
  onHoverCell,
}) => {
  const [dragMode, setDragMode] = useState<
    null | 'wall' | 'weight' | 'erase' | 'start' | 'target'
  >(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const cols = grid[0]?.length ?? 0;

  const endDrag = useCallback(() => {
    setDragMode(null);
  }, []);

  const handleCellPointerDown = useCallback(
    (row: number, col: number, button: number) => {
      if (isInteractiveLocked || compact) return;

      const clickedCoord = { row, col };

      if (button === 2) {
        if (!coordsEqual(clickedCoord, start) && !coordsEqual(clickedCoord, target)) {
          setDragMode('erase');
          onCellPaint(row, col, 'erase');
        }
        return;
      }

      if (coordsEqual(clickedCoord, start) || drawTool === 'start') {
        setDragMode('start');
        if (!coordsEqual(clickedCoord, start) && !coordsEqual(clickedCoord, target)) {
          onMoveStart(clickedCoord);
        }
        return;
      }

      if (coordsEqual(clickedCoord, target) || drawTool === 'target') {
        setDragMode('target');
        if (!coordsEqual(clickedCoord, target) && !coordsEqual(clickedCoord, start)) {
          onMoveTarget(clickedCoord);
        }
        return;
      }

      const cell = grid[row][col];
      if (drawTool === 'erase') {
        setDragMode('erase');
        onCellPaint(row, col, 'erase');
      } else if (drawTool === 'weight') {
        const mode = cell.weight > 1 ? 'erase' : 'weight';
        setDragMode(mode);
        onCellPaint(row, col, mode);
      } else {
        const mode = cell.isWall ? 'erase' : 'wall';
        setDragMode(mode);
        onCellPaint(row, col, mode);
      }
    },
    [
      compact,
      drawTool,
      grid,
      isInteractiveLocked,
      onCellPaint,
      onMoveStart,
      onMoveTarget,
      start,
      target,
    ]
  );

  const handleCellPointerEnter = useCallback(
    (row: number, col: number) => {
      const cell = grid[row][col];
      if (onHoverCell && !compact) {
        onHoverCell({
          row,
          col,
          isWall: cell.isWall,
          weight: cell.weight,
          visual: cellStates.get(coordKey({ row, col })),
        });
      }

      if (!dragMode || isInteractiveLocked || compact) return;

      const pos = { row, col };
      if (dragMode === 'start') {
        if (!coordsEqual(pos, target)) {
          onMoveStart(pos);
        }
        return;
      }
      if (dragMode === 'target') {
        if (!coordsEqual(pos, start)) {
          onMoveTarget(pos);
        }
        return;
      }

      if (coordsEqual(pos, start) || coordsEqual(pos, target)) return;
      onCellPaint(row, col, dragMode);
    },
    [
      cellStates,
      compact,
      dragMode,
      grid,
      isInteractiveLocked,
      onCellPaint,
      onHoverCell,
      onMoveStart,
      onMoveTarget,
      start,
      target,
    ]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (!dragMode || isInteractiveLocked || compact) return;
      const touch = e.touches[0];
      if (!touch) return;
      const el = document.elementFromPoint(touch.clientX, touch.clientY);
      const cellEl = el?.closest('[data-row][data-col]') as HTMLElement | null;
      if (!cellEl) return;
      const r = Number(cellEl.dataset.row);
      const c = Number(cellEl.dataset.col);
      if (!Number.isNaN(r) && !Number.isNaN(c)) {
        handleCellPointerEnter(r, c);
      }
    },
    [compact, dragMode, handleCellPointerEnter, isInteractiveLocked]
  );

  return (
    <div
      ref={gridRef}
      role="grid"
      aria-label="Interactive pathfinding grid"
      onPointerUp={endDrag}
      onPointerLeave={() => {
        endDrag();
        onHoverCell?.(null);
      }}
      onTouchEnd={endDrag}
      onTouchMove={handleTouchMove}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
      }}
      className={`grid w-full border border-amber-300/80 bg-amber-100/50 rounded-lg overflow-hidden shadow-xs ${
        compact ? 'pointer-events-none' : 'touch-none cursor-crosshair'
      }`}
    >
      {grid.map((rowArr, rIdx) =>
        rowArr.map((cell, cIdx) => {
          const key = `${rIdx},${cIdx}`;
          return (
            <GridCellItem
              key={key}
              row={rIdx}
              col={cIdx}
              isWall={cell.isWall}
              weight={cell.weight}
              isStart={start.row === rIdx && start.col === cIdx}
              isTarget={target.row === rIdx && target.col === cIdx}
              visual={cellStates.get(key)}
              showOrderNumbers={showOrderNumbers}
              compact={compact}
              onPointerDown={handleCellPointerDown}
              onPointerEnter={handleCellPointerEnter}
            />
          );
        })
      )}
    </div>
  );
};
