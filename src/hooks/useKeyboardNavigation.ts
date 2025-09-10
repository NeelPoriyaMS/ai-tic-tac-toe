import { useEffect, useCallback } from 'react'

interface UseKeyboardNavigationProps {
  onCellClick: (index: number) => void
  onNewGame: () => void
  onResetScores: () => void
  gameStatus: 'playing' | 'won' | 'draw'
  isAIThinking: boolean
  board: (string | null)[]
}

/**
 * Custom hook for keyboard navigation in the tic-tac-toe game
 * Provides keyboard shortcuts for game controls and cell selection
 */
export function useKeyboardNavigation({
  onCellClick,
  onNewGame,
  onResetScores,
  gameStatus,
  isAIThinking,
  board
}: UseKeyboardNavigationProps) {
  const handleKeyPress = useCallback((event: KeyboardEvent) => {
    // Prevent keyboard navigation during AI thinking
    if (isAIThinking) {
      return
    }

    // Handle number keys 1-9 for cell selection
    if (event.key >= '1' && event.key <= '9') {
      event.preventDefault()
      const cellIndex = parseInt(event.key) - 1
      
      // Only allow moves during active gameplay
      if (gameStatus === 'playing' && board[cellIndex] === null) {
        onCellClick(cellIndex)
      }
      return
    }

    // Handle keyboard shortcuts
    switch (event.key.toLowerCase()) {
      case 'n':
        // New game shortcut (N key)
        if (event.ctrlKey || event.metaKey) {
          event.preventDefault()
          onNewGame()
        }
        break
      
      case 'r':
        // Reset scores shortcut (Ctrl/Cmd + R)
        if (event.ctrlKey || event.metaKey) {
          event.preventDefault()
          onResetScores()
        }
        break
      
      case ' ':
      case 'enter':
        // Spacebar or Enter for new game when game is over
        if (gameStatus !== 'playing') {
          event.preventDefault()
          onNewGame()
        }
        break
      
      case 'escape':
        // Escape key for new game
        event.preventDefault()
        onNewGame()
        break
    }
  }, [onCellClick, onNewGame, onResetScores, gameStatus, isAIThinking, board])

  useEffect(() => {
    // Add keyboard event listener
    document.addEventListener('keydown', handleKeyPress)
    
    // Cleanup event listener on unmount
    return () => {
      document.removeEventListener('keydown', handleKeyPress)
    }
  }, [handleKeyPress])

  // Return keyboard shortcuts info for display
  return {
    shortcuts: {
      cellSelection: 'Press 1-9 to select cells',
      newGame: 'Press Ctrl+N or Escape for new game',
      resetScores: 'Press Ctrl+R to reset scores',
      gameOver: 'Press Space or Enter to start new game when game ends'
    }
  }
}