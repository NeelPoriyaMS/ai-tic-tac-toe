import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import GameStatus from '../GameStatus';
import { GameStatus as GameStatusType } from '../../types/game';

describe('GameStatus Component', () => {
  const defaultProps = {
    gameStatus: 'playing' as GameStatusType,
    currentPlayer: 'X' as const,
    winner: null,
    isAIThinking: false
  };

  describe('Rendering', () => {
    it('renders correctly with default props', () => {
      render(<GameStatus {...defaultProps} />);
      
      const status = screen.getByTestId('game-status');
      expect(status).toBeInTheDocument();
      expect(status).toHaveAttribute('role', 'status');
      expect(status).toHaveAttribute('aria-live', 'polite');
    });

    it('displays correct message for player turn', () => {
      render(<GameStatus {...defaultProps} currentPlayer="X" />);
      
      expect(screen.getByText('Your turn')).toBeInTheDocument();
      expect(screen.getByTestId('game-status')).toHaveClass('game-status--player-turn');
      expect(screen.getByTestId('game-status')).toHaveAttribute('aria-label', 'Current turn: Player');
    });

    it('displays correct message for AI turn', () => {
      render(<GameStatus {...defaultProps} currentPlayer="O" />);
      
      expect(screen.getByText("AI's turn")).toBeInTheDocument();
      expect(screen.getByTestId('game-status')).toHaveClass('game-status--ai-turn');
      expect(screen.getByTestId('game-status')).toHaveAttribute('aria-label', 'Current turn: AI');
    });
  });

  describe('AI Thinking State', () => {
    it('displays AI thinking message with spinner', () => {
      render(<GameStatus {...defaultProps} isAIThinking={true} />);
      
      expect(screen.getByText('AI is thinking...')).toBeInTheDocument();
      expect(screen.getByTestId('game-status')).toHaveClass('game-status--thinking');
      expect(screen.getByTestId('game-status')).toHaveAttribute('aria-label', 'AI is calculating next move');
      
      // Check for spinner
      const spinner = document.querySelector('.spinner');
      expect(spinner).toBeInTheDocument();
    });

    it('prioritizes AI thinking over current player state', () => {
      render(<GameStatus {...defaultProps} currentPlayer="X" isAIThinking={true} />);
      
      expect(screen.getByText('AI is thinking...')).toBeInTheDocument();
      expect(screen.queryByText('Your turn')).not.toBeInTheDocument();
      expect(screen.getByTestId('game-status')).toHaveClass('game-status--thinking');
    });
  });

  describe('Game Over States', () => {
    it('displays player win message', () => {
      render(<GameStatus {...defaultProps} gameStatus="won" winner="X" />);
      
      expect(screen.getByText('You win! 🎉')).toBeInTheDocument();
      expect(screen.getByTestId('game-status')).toHaveClass('game-status--player-win');
      expect(screen.getByTestId('game-status')).toHaveAttribute('aria-label', 'Game over: Player wins');
    });

    it('displays AI win message', () => {
      render(<GameStatus {...defaultProps} gameStatus="won" winner="O" />);
      
      expect(screen.getByText('AI wins! 🤖')).toBeInTheDocument();
      expect(screen.getByTestId('game-status')).toHaveClass('game-status--ai-win');
      expect(screen.getByTestId('game-status')).toHaveAttribute('aria-label', 'Game over: AI wins');
    });

    it('displays draw message', () => {
      render(<GameStatus {...defaultProps} gameStatus="draw" />);
      
      expect(screen.getByText("It's a draw! 🤝")).toBeInTheDocument();
      expect(screen.getByTestId('game-status')).toHaveClass('game-status--draw');
      expect(screen.getByTestId('game-status')).toHaveAttribute('aria-label', 'Game over: Draw');
    });

    it('handles won state without winner gracefully', () => {
      render(<GameStatus {...defaultProps} gameStatus="won" winner={null} />);
      
      expect(screen.getByText('Game won!')).toBeInTheDocument();
      expect(screen.getByTestId('game-status')).toHaveAttribute('aria-label', 'Game over');
    });
  });

  describe('CSS Classes', () => {
    it('applies correct class for player turn', () => {
      render(<GameStatus {...defaultProps} currentPlayer="X" />);
      
      const status = screen.getByTestId('game-status');
      expect(status).toHaveClass('game-status', 'game-status--player-turn');
    });

    it('applies correct class for AI turn', () => {
      render(<GameStatus {...defaultProps} currentPlayer="O" />);
      
      const status = screen.getByTestId('game-status');
      expect(status).toHaveClass('game-status', 'game-status--ai-turn');
    });

    it('applies correct class for AI thinking', () => {
      render(<GameStatus {...defaultProps} isAIThinking={true} />);
      
      const status = screen.getByTestId('game-status');
      expect(status).toHaveClass('game-status', 'game-status--thinking');
    });

    it('applies correct class for player win', () => {
      render(<GameStatus {...defaultProps} gameStatus="won" winner="X" />);
      
      const status = screen.getByTestId('game-status');
      expect(status).toHaveClass('game-status', 'game-status--player-win');
    });

    it('applies correct class for AI win', () => {
      render(<GameStatus {...defaultProps} gameStatus="won" winner="O" />);
      
      const status = screen.getByTestId('game-status');
      expect(status).toHaveClass('game-status', 'game-status--ai-win');
    });

    it('applies correct class for draw', () => {
      render(<GameStatus {...defaultProps} gameStatus="draw" />);
      
      const status = screen.getByTestId('game-status');
      expect(status).toHaveClass('game-status', 'game-status--draw');
    });
  });

  describe('Accessibility', () => {
    it('has proper ARIA attributes', () => {
      render(<GameStatus {...defaultProps} />);
      
      const status = screen.getByTestId('game-status');
      expect(status).toHaveAttribute('role', 'status');
      expect(status).toHaveAttribute('aria-live', 'polite');
      expect(status).toHaveAttribute('aria-label');
    });

    it('updates aria-label based on game state', () => {
      const { rerender } = render(<GameStatus {...defaultProps} currentPlayer="X" />);
      expect(screen.getByTestId('game-status')).toHaveAttribute('aria-label', 'Current turn: Player');

      rerender(<GameStatus {...defaultProps} currentPlayer="O" />);
      expect(screen.getByTestId('game-status')).toHaveAttribute('aria-label', 'Current turn: AI');

      rerender(<GameStatus {...defaultProps} isAIThinking={true} />);
      expect(screen.getByTestId('game-status')).toHaveAttribute('aria-label', 'AI is calculating next move');

      rerender(<GameStatus {...defaultProps} gameStatus="won" winner="X" />);
      expect(screen.getByTestId('game-status')).toHaveAttribute('aria-label', 'Game over: Player wins');
    });

    it('hides spinner from screen readers', () => {
      render(<GameStatus {...defaultProps} isAIThinking={true} />);
      
      const spinnerContainer = document.querySelector('.game-status__spinner');
      expect(spinnerContainer).toHaveAttribute('aria-hidden', 'true');
    });
  });

  describe('Message Content', () => {
    it('displays correct messages for all states', () => {
      const testCases = [
        { props: { currentPlayer: 'X' as const }, expected: 'Your turn' },
        { props: { currentPlayer: 'O' as const }, expected: "AI's turn" },
        { props: { isAIThinking: true }, expected: 'AI is thinking...' },
        { props: { gameStatus: 'won' as GameStatusType, winner: 'X' as const }, expected: 'You win! 🎉' },
        { props: { gameStatus: 'won' as GameStatusType, winner: 'O' as const }, expected: 'AI wins! 🤖' },
        { props: { gameStatus: 'draw' as GameStatusType }, expected: "It's a draw! 🤝" }
      ];

      testCases.forEach(({ props, expected }) => {
        const { unmount } = render(<GameStatus {...defaultProps} {...props} />);
        expect(screen.getByText(expected)).toBeInTheDocument();
        unmount();
      });
    });
  });

  describe('Spinner Visibility', () => {
    it('shows spinner only when AI is thinking', () => {
      const { rerender } = render(<GameStatus {...defaultProps} isAIThinking={false} />);
      expect(document.querySelector('.spinner')).not.toBeInTheDocument();

      rerender(<GameStatus {...defaultProps} isAIThinking={true} />);
      expect(document.querySelector('.spinner')).toBeInTheDocument();

      rerender(<GameStatus {...defaultProps} isAIThinking={false} />);
      expect(document.querySelector('.spinner')).not.toBeInTheDocument();
    });
  });
});