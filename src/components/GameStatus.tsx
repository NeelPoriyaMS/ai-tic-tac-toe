import React from 'react';
import { GameStatusProps } from '../types/game';
import './GameStatus.css';

/**
 * GameStatus component that displays current turn, game results, and AI thinking state
 * Provides clear feedback about the current game state to the user
 * Optimized with React.memo to prevent unnecessary re-renders
 */
const GameStatus: React.FC<GameStatusProps> = React.memo(({ 
  gameStatus, 
  currentPlayer, 
  winner, 
  isAIThinking 
}) => {
  const getStatusMessage = (): string => {
    if (isAIThinking) {
      return 'AI is thinking...';
    }

    switch (gameStatus) {
      case 'won':
        if (winner === 'X') {
          return 'You win! 🎉';
        } else if (winner === 'O') {
          return 'AI wins! 🤖';
        }
        return 'Game won!';
      
      case 'draw':
        return "It's a draw! 🤝";
      
      case 'playing':
      default:
        if (currentPlayer === 'X') {
          return 'Your turn';
        } else {
          return "AI's turn";
        }
    }
  };

  const getStatusType = (): string => {
    if (isAIThinking) {
      return 'thinking';
    }

    switch (gameStatus) {
      case 'won':
        return winner === 'X' ? 'player-win' : 'ai-win';
      case 'draw':
        return 'draw';
      case 'playing':
      default:
        return currentPlayer === 'X' ? 'player-turn' : 'ai-turn';
    }
  };

  const getAriaLabel = (): string => {
    if (isAIThinking) {
      return 'AI is calculating next move';
    }

    switch (gameStatus) {
      case 'won':
        if (winner === 'X') {
          return 'Game over: Player wins';
        } else if (winner === 'O') {
          return 'Game over: AI wins';
        }
        return 'Game over';
      
      case 'draw':
        return 'Game over: Draw';
      
      case 'playing':
      default:
        return `Current turn: ${currentPlayer === 'X' ? 'Player' : 'AI'}`;
    }
  };

  return (
    <div 
      className={`game-status game-status--${getStatusType()}`}
      role="status"
      aria-live="polite"
      aria-label={getAriaLabel()}
      data-testid="game-status"
    >
      <div className="game-status__content">
        {isAIThinking && (
          <div className="game-status__spinner" aria-hidden="true">
            <div className="spinner"></div>
          </div>
        )}
        <span className="game-status__message">
          {getStatusMessage()}
        </span>
      </div>
    </div>
  );
})

// Display name for debugging
GameStatus.displayName = 'GameStatus'

export default GameStatus;