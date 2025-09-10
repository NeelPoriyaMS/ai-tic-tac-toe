import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Cell from '../Cell';

describe('Cell Component', () => {
  const defaultProps = {
    value: null,
    index: 0,
    isWinning: false,
    onClick: vi.fn(),
    disabled: false
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('renders empty cell correctly', () => {
      render(<Cell {...defaultProps} />);
      
      const cell = screen.getByTestId('cell-0');
      expect(cell).toBeInTheDocument();
      expect(cell).toHaveClass('cell', 'cell--empty');
      expect(cell).not.toBeDisabled();
      expect(cell).toHaveAttribute('aria-label', 'Cell 1, empty');
    });

    it('renders cell with X value', () => {
      render(<Cell {...defaultProps} value="X" />);
      
      const cell = screen.getByTestId('cell-0');
      expect(cell).toHaveTextContent('X');
      expect(cell).toHaveClass('cell', 'cell--filled', 'cell--x');
      expect(cell).toHaveAttribute('aria-label', 'Cell 1, contains X');
    });

    it('renders cell with O value', () => {
      render(<Cell {...defaultProps} value="O" />);
      
      const cell = screen.getByTestId('cell-0');
      expect(cell).toHaveTextContent('O');
      expect(cell).toHaveClass('cell', 'cell--filled', 'cell--o');
      expect(cell).toHaveAttribute('aria-label', 'Cell 1, contains O');
    });

    it('renders winning cell with special styling', () => {
      render(<Cell {...defaultProps} value="X" isWinning={true} />);
      
      const cell = screen.getByTestId('cell-0');
      expect(cell).toHaveClass('cell--winning');
    });

    it('renders disabled cell correctly', () => {
      render(<Cell {...defaultProps} disabled={true} />);
      
      const cell = screen.getByTestId('cell-0');
      expect(cell).toHaveClass('cell--disabled');
      expect(cell).toBeDisabled();
    });
  });

  describe('Click Interactions', () => {
    it('calls onClick when empty cell is clicked', () => {
      const mockOnClick = vi.fn();
      render(<Cell {...defaultProps} onClick={mockOnClick} />);
      
      const cell = screen.getByTestId('cell-0');
      fireEvent.click(cell);
      
      expect(mockOnClick).toHaveBeenCalledWith(0);
      expect(mockOnClick).toHaveBeenCalledTimes(1);
    });

    it('does not call onClick when filled cell is clicked', () => {
      const mockOnClick = vi.fn();
      render(<Cell {...defaultProps} value="X" onClick={mockOnClick} />);
      
      const cell = screen.getByTestId('cell-0');
      fireEvent.click(cell);
      
      expect(mockOnClick).not.toHaveBeenCalled();
    });

    it('does not call onClick when disabled cell is clicked', () => {
      const mockOnClick = vi.fn();
      render(<Cell {...defaultProps} disabled={true} onClick={mockOnClick} />);
      
      const cell = screen.getByTestId('cell-0');
      fireEvent.click(cell);
      
      expect(mockOnClick).not.toHaveBeenCalled();
    });

    it('does not call onClick when cell is both filled and disabled', () => {
      const mockOnClick = vi.fn();
      render(<Cell {...defaultProps} value="O" disabled={true} onClick={mockOnClick} />);
      
      const cell = screen.getByTestId('cell-0');
      fireEvent.click(cell);
      
      expect(mockOnClick).not.toHaveBeenCalled();
    });
  });

  describe('CSS Classes', () => {
    it('applies correct classes for empty cell', () => {
      render(<Cell {...defaultProps} />);
      
      const cell = screen.getByTestId('cell-0');
      expect(cell).toHaveClass('cell', 'cell--empty');
      expect(cell).not.toHaveClass('cell--filled', 'cell--x', 'cell--o', 'cell--winning', 'cell--disabled');
    });

    it('applies correct classes for X cell', () => {
      render(<Cell {...defaultProps} value="X" />);
      
      const cell = screen.getByTestId('cell-0');
      expect(cell).toHaveClass('cell', 'cell--filled', 'cell--x');
      expect(cell).not.toHaveClass('cell--empty', 'cell--o');
    });

    it('applies correct classes for O cell', () => {
      render(<Cell {...defaultProps} value="O" />);
      
      const cell = screen.getByTestId('cell-0');
      expect(cell).toHaveClass('cell', 'cell--filled', 'cell--o');
      expect(cell).not.toHaveClass('cell--empty', 'cell--x');
    });

    it('applies winning class when isWinning is true', () => {
      render(<Cell {...defaultProps} value="X" isWinning={true} />);
      
      const cell = screen.getByTestId('cell-0');
      expect(cell).toHaveClass('cell--winning');
    });

    it('applies disabled class when disabled is true', () => {
      render(<Cell {...defaultProps} disabled={true} />);
      
      const cell = screen.getByTestId('cell-0');
      expect(cell).toHaveClass('cell--disabled');
    });

    it('applies multiple state classes correctly', () => {
      render(<Cell {...defaultProps} value="O" isWinning={true} disabled={true} />);
      
      const cell = screen.getByTestId('cell-0');
      expect(cell).toHaveClass('cell', 'cell--filled', 'cell--o', 'cell--winning', 'cell--disabled');
    });
  });

  describe('Accessibility', () => {
    it('has proper aria-label for different states', () => {
      const { rerender } = render(<Cell {...defaultProps} index={4} />);
      expect(screen.getByTestId('cell-4')).toHaveAttribute('aria-label', 'Cell 5, empty');

      rerender(<Cell {...defaultProps} index={4} value="X" />);
      expect(screen.getByTestId('cell-4')).toHaveAttribute('aria-label', 'Cell 5, contains X');

      rerender(<Cell {...defaultProps} index={4} value="O" />);
      expect(screen.getByTestId('cell-4')).toHaveAttribute('aria-label', 'Cell 5, contains O');
    });

    it('has aria-hidden on content span', () => {
      render(<Cell {...defaultProps} value="X" />);
      
      const content = screen.getByText('X');
      expect(content).toHaveAttribute('aria-hidden', 'true');
    });

    it('is properly disabled when needed', () => {
      const { rerender } = render(<Cell {...defaultProps} />);
      expect(screen.getByTestId('cell-0')).not.toBeDisabled();

      rerender(<Cell {...defaultProps} disabled={true} />);
      expect(screen.getByTestId('cell-0')).toBeDisabled();

      rerender(<Cell {...defaultProps} value="X" />);
      expect(screen.getByTestId('cell-0')).toBeDisabled();
    });
  });
});