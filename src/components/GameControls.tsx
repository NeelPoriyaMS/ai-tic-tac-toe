import React, { useState } from 'react'
import './GameControls.css'

interface GameControlsProps {
  onNewGame: () => void
  onResetScores: () => void
}

export const GameControls: React.FC<GameControlsProps> = React.memo(({
  onNewGame,
  onResetScores
}) => {
  const [showConfirmation, setShowConfirmation] = useState(false)

  const handleResetScores = () => {
    setShowConfirmation(true)
  }

  const confirmResetScores = () => {
    onResetScores()
    setShowConfirmation(false)
  }

  const cancelResetScores = () => {
    setShowConfirmation(false)
  }

  return (
    <div className="game-controls">
      <button 
        className="control-button new-game-button"
        onClick={onNewGame}
        type="button"
        aria-label="Start a new game (Ctrl+N or Escape)"
      >
        New Game
      </button>
      
      {!showConfirmation ? (
        <button 
          className="control-button reset-scores-button"
          onClick={handleResetScores}
          type="button"
          aria-label="Reset all scores (Ctrl+R)"
        >
          Reset Scores
        </button>
      ) : (
        <div className="confirmation-dialog" role="dialog" aria-label="Confirm reset scores">
          <span className="confirmation-text">Reset all scores?</span>
          <button 
            className="control-button confirm-button"
            onClick={confirmResetScores}
            type="button"
            aria-label="Confirm reset scores"
          >
            Yes
          </button>
          <button 
            className="control-button cancel-button"
            onClick={cancelResetScores}
            type="button"
            aria-label="Cancel reset scores"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  )
})

// Display name for debugging
GameControls.displayName = 'GameControls'