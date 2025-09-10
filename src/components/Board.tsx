import React from 'react';
import { BoardProps } from '../types/game';
import Cell from './Cell';
import './Board.css';

/**
 * Board component that renders the 3x3 tic-tac-toe grid
 * Manages the layout of 9 Cell components and winning line highlighting
 * Optimized with React.memo to prevent unnecessary re-renders
 */
const Board: React.FC<BoardProps> = React.memo(({ 
  board, 
  winningLine, 
  onCellClick, 
  disabled 
}) => {
  const isWinningCell = (index: number): boolean => {
    return winningLine ? winningLine.includes(index) : false;
  };

  return (
    <div 
      className="board" 
      role="grid" 
      aria-label="Tic-tac-toe game board"
      data-testid="game-board"
    >
      {board.map((cellValue, index) => (
        <div 
          key={index} 
          className="board__cell-container"
          role="gridcell"
        >
          <Cell
            value={cellValue}
            index={index}
            isWinning={isWinningCell(index)}
            onClick={onCellClick}
            disabled={disabled}
          />
        </div>
      ))}
    </div>
  );
})

// Display name for debugging
Board.displayName = 'Board'

export default Board;