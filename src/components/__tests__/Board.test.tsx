import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Board from '../Board';
import { CellValue } from '../../types/game';

describe('Board Component', () => {
  const defaultProps = {
    board: Array(9).fill(null) as CellValue[],
    winningLine: null,
    onCellClick: vi.fn(),
    disabled: false
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders empty board correctly', () => {
      render(<Board {...defaultProps} />);
      
      const board = screen.getByTestId('game-board');
      expect(board).toBeInTheDocument();
      expect(board).toHaveAttribute('role', 'grid');
      expect(board).toHaveAttribute('aria-label', 'Tic-tac-toe game board');
      
      // Should render 9 cells
      const cells = screen.getAllByTestId(/cell-\d/);
      expect(cells).toHaveLength(9);
    });

    it('renders board with mixed values', () => {
      const boardWithMoves: CellValue[] = [
        'X', null, 'O',
        null, 'X', null,
        'O', null, null
      ];
      
      render(<Board {...defaultProps} board={boardWithMoves} />);
      
      // Check specific cell values
      expect(screen.getByTestId('cell-0')).toHaveTextContent('X');
      expect(screen.getByTestId('cell-1')).toHaveTextContent('');
      expect(screen.getByTestId('cell-2')).toHaveTextContent('O');
      expect(screen.getByTestId('cell-4')).toHaveTextContent('X');
      expect(screen.getByTestId('cell-6')).toHaveTextContent('O');
    });

    it('renders all cells with correct indices', () => {
      render(<Board {...defaultProps} />);
      
      for (let i = 0; i < 9; i++) {
        const cell = screen.getByTestId(`cell-${i}`);
        expect(cell).toBeInTheDocument();
        expect(cell).toHaveAttribute('aria-label', `Cell ${i + 1}, empty`);
      }
    });
  });

  describe('Winning Line Highlighting', () => {
    it('highlights winning cells correctly', () => {
      const boardWithWin: CellValue[] = [
        'X', 'X', 'X',
        'O', 'O', null,
        null, null, null
      ];
      const winningLine = [0, 1, 2];
      
      render(<Board {...defaultProps} board={boardWithWin} winningLine={winningLine} />);
      
      // Winning cells should have winning class
      expect(screen.getByTestId('cell-0')).toHaveClass('cell--winning');
      expect(screen.getByTestId('cell-1')).toHaveClass('cell--winning');
      expect(screen.getByTestId('cell-2')).toHaveClass('cell--winning');
      
      // Non-winning cells should not have winning class
      expect(screen.getByTestId('cell-3')).not.toHaveClass('cell--winning');
      expect(screen.getByTestId('cell-4')).not.toHaveClass('cell--winning');
    });

    it('handles diagonal winning line', () => {
      const boardWithDiagonalWin: CellValue[] = [
        'O', 'X', 'X',
        'X', 'O', 'X',
        'X', 'O', 'O'
      ];
      const diagonalWinningLine = [0, 4, 8];
      
      render(<Board {...defaultProps} board={boardWithDiagonalWin} winningLine={diagonalWinningLine} />);
      
      expect(screen.getByTestId('cell-0')).toHaveClass('cell--winning');
      expect(screen.getByTestId('cell-4')).toHaveClass('cell--winning');
      expect(screen.getByTestId('cell-8')).toHaveClass('cell--winning');
      
      // Other cells should not be highlighted
      expect(screen.getByTestId('cell-1')).not.toHaveClass('cell--winning');
      expect(screen.getByTestId('cell-2')).not.toHaveClass('cell--winning');
    });

    it('handles no winning line', () => {
      render(<Board {...defaultProps} winningLine={null} />);
      
      // No cells should have winning class
      for (let i = 0; i < 9; i++) {
        expect(screen.getByTestId(`cell-${i}`)).not.toHaveClass('cell--winning');
      }
    });
  });

  describe('Cell Interactions', () => {
    it('forwards cell clicks to onCellClick handler', () => {
      const mockOnCellClick = vi.fn();
      render(<Board {...defaultProps} onCellClick={mockOnCellClick} />);
      
      const cell3 = screen.getByTestId('cell-3');
      fireEvent.click(cell3);
      
      expect(mockOnCellClick).toHaveBeenCalledWith(3);
      expect(mockOnCellClick).toHaveBeenCalledTimes(1);
    });

    it('forwards clicks from multiple cells correctly', () => {
      const mockOnCellClick = vi.fn();
      render(<Board {...defaultProps} onCellClick={mockOnCellClick} />);
      
      fireEvent.click(screen.getByTestId('cell-0'));
      fireEvent.click(screen.getByTestId('cell-4'));
      fireEvent.click(screen.getByTestId('cell-8'));
      
      expect(mockOnCellClick).toHaveBeenCalledTimes(3);
      expect(mockOnCellClick).toHaveBeenNthCalledWith(1, 0);
      expect(mockOnCellClick).toHaveBeenNthCalledWith(2, 4);
      expect(mockOnCellClick).toHaveBeenNthCalledWith(3, 8);
    });

    it('does not trigger clicks on filled cells', () => {
      const mockOnCellClick = vi.fn();
      const boardWithMoves: CellValue[] = [
        'X', null, null,
        null, null, null,
        null, null, null
      ];
      
      render(<Board {...defaultProps} board={boardWithMoves} onCellClick={mockOnCellClick} />);
      
      // Click on filled cell
      fireEvent.click(screen.getByTestId('cell-0'));
      expect(mockOnCellClick).not.toHaveBeenCalled();
      
      // Click on empty cell should work
      fireEvent.click(screen.getByTestId('cell-1'));
      expect(mockOnCellClick).toHaveBeenCalledWith(1);
    });
  });

  describe('Disabled State', () => {
    it('disables all cells when board is disabled', () => {
      render(<Board {...defaultProps} disabled={true} />);
      
      for (let i = 0; i < 9; i++) {
        const cell = screen.getByTestId(`cell-${i}`);
        expect(cell).toBeDisabled();
        expect(cell).toHaveClass('cell--disabled');
      }
    });

    it('does not trigger clicks when disabled', () => {
      const mockOnCellClick = vi.fn();
      render(<Board {...defaultProps} disabled={true} onCellClick={mockOnCellClick} />);
      
      fireEvent.click(screen.getByTestId('cell-0'));
      fireEvent.click(screen.getByTestId('cell-4'));
      
      expect(mockOnCellClick).not.toHaveBeenCalled();
    });

    it('enables cells when not disabled', () => {
      render(<Board {...defaultProps} disabled={false} />);
      
      // Empty cells should not be disabled
      for (let i = 0; i < 9; i++) {
        const cell = screen.getByTestId(`cell-${i}`);
        expect(cell).not.toBeDisabled();
        expect(cell).not.toHaveClass('cell--disabled');
      }
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA attributes', () => {
      render(<Board {...defaultProps} />);
      
      const board = screen.getByTestId('game-board');
      expect(board).toHaveAttribute('role', 'grid');
      expect(board).toHaveAttribute('aria-label', 'Tic-tac-toe game board');
    });

    it('has gridcell role for each cell container', () => {
      render(<Board {...defaultProps} />);
      
      const cellContainers = screen.getAllByRole('gridcell');
      expect(cellContainers).toHaveLength(9);
    });
  });

  describe('Grid Layout', () => {
    it('renders cells in correct order', () => {
      const numberedBoard: CellValue[] = [
        'X', 'O', 'X',
        'O', 'X', 'O', 
        'X', 'O', 'X'
      ];
      
      render(<Board {...defaultProps} board={numberedBoard} />);
      
      // Verify each cell has the correct content in the correct position
      expect(screen.getByTestId('cell-0')).toHaveTextContent('X');
      expect(screen.getByTestId('cell-1')).toHaveTextContent('O');
      expect(screen.getByTestId('cell-2')).toHaveTextContent('X');
      expect(screen.getByTestId('cell-3')).toHaveTextContent('O');
      expect(screen.getByTestId('cell-4')).toHaveTextContent('X');
      expect(screen.getByTestId('cell-5')).toHaveTextContent('O');
      expect(screen.getByTestId('cell-6')).toHaveTextContent('X');
      expect(screen.getByTestId('cell-7')).toHaveTextContent('O');
      expect(screen.getByTestId('cell-8')).toHaveTextContent('X');
    });
  });
});