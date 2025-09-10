import React from 'react'
import { ScoreState } from '../types/game'
import './GameHeader.css'

interface GameHeaderProps {
  scoreState: ScoreState
}

export const GameHeader: React.FC<GameHeaderProps> = React.memo(({ scoreState }) => {
  return (
    <header className="game-header">
      <div className="header-content">
        <h1 className="game-title">Tic Tac Toe</h1>
        <p className="game-subtitle">Challenge the AI and test your strategy!</p>
      </div>
      
      <div className="score-display" role="region" aria-label="Game scores">
        <div className="score-item player-score">
          <span className="score-label">You</span>
          <span className="score-value" aria-label={`Player wins: ${scoreState.playerWins}`}>
            {scoreState.playerWins}
          </span>
        </div>
        
        <div className="score-separator" aria-hidden="true">vs</div>
        
        <div className="score-item ai-score">
          <span className="score-label">AI</span>
          <span className="score-value" aria-label={`AI wins: ${scoreState.aiWins}`}>
            {scoreState.aiWins}
          </span>
        </div>
        
        <div className="score-item draws-score">
          <span className="score-label">Draws</span>
          <span className="score-value" aria-label={`Draws: ${scoreState.draws}`}>
            {scoreState.draws}
          </span>
        </div>
      </div>
    </header>
  )
})

// Display name for debugging
GameHeader.displayName = 'GameHeader'