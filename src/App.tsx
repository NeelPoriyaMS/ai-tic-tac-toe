import { useState, useCallback, useEffect } from 'react'
import { GameState, ScoreState, Player, GameStatus as GameStatusType } from './types/game'
import { INITIAL_GAME_STATE, INITIAL_SCORE_STATE } from './constants/game'
import { checkWinner, isBoardFull, makeMove, calculateAIMove, isValidMove } from './utils/gameLogic'
import { saveScoresToStorage, loadScoresFromStorage, clearScoresFromStorage } from './utils/localStorage'
import { measureAIPerformance } from './utils/performance'
import { Board, GameStatus, GameControls, GameHeader, ErrorBoundary } from './components'
import { useKeyboardNavigation } from './hooks/useKeyboardNavigation'
import './styles/App.css'

function App() {
  // Game state management
  const [gameState, setGameState] = useState<GameState>(INITIAL_GAME_STATE)
  const [scoreState, setScoreState] = useState<ScoreState>(() => {
    // Initialize score state from localStorage on component mount with error handling
    try {
      return loadScoresFromStorage()
    } catch (error) {
      console.error('Failed to load scores from localStorage:', error)
      return INITIAL_SCORE_STATE
    }
  })
  const [isAIThinking, setIsAIThinking] = useState(false)

  // Save scores to localStorage whenever scoreState changes
  useEffect(() => {
    try {
      saveScoresToStorage(scoreState)
    } catch (error) {
      console.error('Failed to save scores to localStorage:', error)
      // Continue execution even if localStorage fails
    }
  }, [scoreState])

  // Handle player cell clicks
  const handleCellClick = useCallback((index: number) => {
    // Prevent moves during AI turn, game over, or invalid moves
    if (isAIThinking || gameState.gameStatus !== 'playing' || !isValidMove(gameState.board, index)) {
      return
    }

    // Make player move
    const newBoard = makeMove(gameState.board, index, 'X')
    const { winner, winningLine } = checkWinner(newBoard)
    
    let newGameStatus: GameStatusType = gameState.gameStatus
    let newWinner = winner

    if (winner) {
      newGameStatus = 'won'
      // Update scores for player win
      setScoreState(prev => ({
        ...prev,
        playerWins: prev.playerWins + 1
      }))
    } else if (isBoardFull(newBoard)) {
      newGameStatus = 'draw'
      // Update scores for draw
      setScoreState(prev => ({
        ...prev,
        draws: prev.draws + 1
      }))
    }

    // Update game state with player move
    setGameState({
      board: newBoard,
      currentPlayer: 'O',
      gameStatus: newGameStatus,
      winner: newWinner,
      winningLine
    })

    // Trigger AI move if game is still playing
    if (newGameStatus === 'playing') {
      makeAIMove(newBoard)
    }
  }, [gameState, isAIThinking])

  // Handle AI moves with async processing
  const makeAIMove = useCallback(async (currentBoard: (Player | null)[]) => {
    setIsAIThinking(true)

    try {
      // Add small delay to show AI thinking state
      await new Promise(resolve => setTimeout(resolve, 500))

      // Measure AI calculation performance
      const { result: aiMoveIndex, duration } = await measureAIPerformance(() => 
        calculateAIMove(currentBoard)
      )
      
      // Log performance metrics in development
      if (process.env.NODE_ENV === 'development') {
        console.log(`AI calculation completed in ${duration.toFixed(2)}ms`)
      }

      const newBoard = makeMove(currentBoard, aiMoveIndex, 'O')
      const { winner, winningLine } = checkWinner(newBoard)
      
      let newGameStatus: GameStatusType = 'playing'
      let newWinner = winner

      if (winner) {
        newGameStatus = 'won'
        // Update scores for AI win
        setScoreState(prev => ({
          ...prev,
          aiWins: prev.aiWins + 1
        }))
      } else if (isBoardFull(newBoard)) {
        newGameStatus = 'draw'
        // Update scores for draw
        setScoreState(prev => ({
          ...prev,
          draws: prev.draws + 1
        }))
      }

      // Update game state with AI move
      setGameState({
        board: newBoard,
        currentPlayer: 'X',
        gameStatus: newGameStatus,
        winner: newWinner,
        winningLine
      })
    } catch (error) {
      console.error('AI move calculation failed:', error)
      // Fallback: end turn without AI move
      setGameState(prev => ({
        ...prev,
        currentPlayer: 'X'
      }))
    } finally {
      setIsAIThinking(false)
    }
  }, [])

  // Reset game to initial state
  const resetGame = useCallback(() => {
    setGameState(INITIAL_GAME_STATE)
    setIsAIThinking(false)
  }, [])

  // Reset all scores
  const resetScores = useCallback(() => {
    setScoreState(INITIAL_SCORE_STATE)
    try {
      clearScoresFromStorage()
    } catch (error) {
      console.error('Failed to clear scores from localStorage:', error)
      // Continue execution even if localStorage fails
    }
  }, [])

  // Initialize keyboard navigation
  const { shortcuts } = useKeyboardNavigation({
    onCellClick: handleCellClick,
    onNewGame: resetGame,
    onResetScores: resetScores,
    gameStatus: gameState.gameStatus,
    isAIThinking,
    board: gameState.board
  })

  return (
    <ErrorBoundary>
      <div className="app">
        <GameHeader scoreState={scoreState} />

        <main className="game-container">
          <GameStatus
            gameStatus={gameState.gameStatus}
            currentPlayer={gameState.currentPlayer}
            winner={gameState.winner}
            isAIThinking={isAIThinking}
          />
          
          <Board
            board={gameState.board}
            winningLine={gameState.winningLine}
            onCellClick={handleCellClick}
            disabled={isAIThinking || gameState.gameStatus !== 'playing'}
          />

          <GameControls
            onNewGame={resetGame}
            onResetScores={resetScores}
          />
        </main>
      </div>
    </ErrorBoundary>
  )
}

export default App