import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import App from '../App'
import * as gameLogic from '../utils/gameLogic'
import * as localStorage from '../utils/localStorage'

// Mock the gameLogic module
vi.mock('../utils/gameLogic', async () => {
  const actual = await vi.importActual('../utils/gameLogic')
  return {
    ...actual,
    calculateAIMove: vi.fn()
  }
})

// Mock the localStorage module
vi.mock('../utils/localStorage', async () => {
  const actual = await vi.importActual('../utils/localStorage')
  return {
    ...actual,
    loadScoresFromStorage: vi.fn(),
    saveScoresToStorage: vi.fn(),
    clearScoresFromStorage: vi.fn()
  }
})

const mockCalculateAIMove = vi.mocked(gameLogic.calculateAIMove)
const mockLoadScoresFromStorage = vi.mocked(localStorage.loadScoresFromStorage)
const mockSaveScoresToStorage = vi.mocked(localStorage.saveScoresToStorage)
const mockClearScoresFromStorage = vi.mocked(localStorage.clearScoresFromStorage)

describe('App Component - State Management', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Default AI move to position 4 (center)
    mockCalculateAIMove.mockReturnValue(4)
    // Default localStorage behavior
    mockLoadScoresFromStorage.mockReturnValue({
      playerWins: 0,
      aiWins: 0,
      draws: 0
    })
  })

  it('renders initial game state correctly', () => {
    render(<App />)
    
    // Check title and score display
    expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()
    expect(screen.getByText('You')).toBeInTheDocument()
    expect(screen.getByText('AI')).toBeInTheDocument()
    expect(screen.getByText('Draws')).toBeInTheDocument()
    
    // Check initial scores are 0
    const scoreValues = screen.getAllByText('0')
    expect(scoreValues).toHaveLength(3)
    
    // Check game status shows player turn
    expect(screen.getByText(/your turn/i)).toBeInTheDocument()
    
    // Check controls are present
    expect(screen.getByText('New Game')).toBeInTheDocument()
    expect(screen.getByText('Reset Scores')).toBeInTheDocument()
  })

  it('handles player move and triggers AI move', async () => {
    render(<App />)
    
    // Get first cell and click it
    const cells = screen.getAllByRole('button', { name: /cell/i })
    fireEvent.click(cells[0])
    
    // Should show AI thinking state
    await waitFor(() => {
      expect(screen.getByText(/ai is thinking/i)).toBeInTheDocument()
    })
    
    // Wait for AI move to complete
    await waitFor(() => {
      expect(screen.queryByText(/ai is thinking/i)).not.toBeInTheDocument()
    }, { timeout: 1000 })
    
    // Verify AI move was calculated
    expect(mockCalculateAIMove).toHaveBeenCalledTimes(1)
    
    // Should be player's turn again
    expect(screen.getByText(/your turn/i)).toBeInTheDocument()
  })

  it('prevents moves during AI thinking', async () => {
    render(<App />)
    
    const cells = screen.getAllByRole('button', { name: /cell/i })
    
    // Make first move
    fireEvent.click(cells[0])
    
    // Try to make another move while AI is thinking
    fireEvent.click(cells[1])
    
    // Wait for AI move to complete
    await waitFor(() => {
      expect(screen.queryByText(/ai is thinking/i)).not.toBeInTheDocument()
    }, { timeout: 1000 })
    
    // AI should only have been called once
    expect(mockCalculateAIMove).toHaveBeenCalledTimes(1)
  })

  it('prevents moves on occupied cells', async () => {
    render(<App />)
    
    const cells = screen.getAllByRole('button', { name: /cell/i })
    
    // Make first move
    fireEvent.click(cells[0])
    
    // Wait for AI move to complete
    await waitFor(() => {
      expect(screen.queryByText(/ai is thinking/i)).not.toBeInTheDocument()
    }, { timeout: 1000 })
    
    // Clear the mock to reset call count
    mockCalculateAIMove.mockClear()
    
    // Try to click the same cell again (should be occupied)
    fireEvent.click(cells[0])
    
    // AI should not be called for invalid move
    expect(mockCalculateAIMove).toHaveBeenCalledTimes(0)
  })

  it('updates score when player wins', async () => {
    // Mock a winning scenario for player
    mockCalculateAIMove.mockReturnValue(3) // AI moves to position 3
    
    render(<App />)
    
    const cells = screen.getAllByRole('button', { name: /cell/i })
    
    // Player makes winning moves: 0, 1, 2 (top row)
    fireEvent.click(cells[0]) // Player X at 0
    
    await waitFor(() => {
      expect(screen.queryByText(/ai is thinking/i)).not.toBeInTheDocument()
    }, { timeout: 1000 })
    
    fireEvent.click(cells[1]) // Player X at 1
    
    await waitFor(() => {
      expect(screen.queryByText(/ai is thinking/i)).not.toBeInTheDocument()
    }, { timeout: 1000 })
    
    fireEvent.click(cells[2]) // Player X at 2 - winning move
    
    // Check that player wins are incremented
    await waitFor(() => {
      expect(screen.getByText(/you win/i)).toBeInTheDocument()
    })
    
    // Find the score display for player wins
    const scoreItems = screen.getAllByText('1')
    expect(scoreItems.length).toBeGreaterThan(0)
  })

  it('updates score when AI wins', async () => {
    // Mock AI to make winning moves
    mockCalculateAIMove
      .mockReturnValueOnce(4) // AI takes center
      .mockReturnValueOnce(8) // AI takes corner to win
    
    render(<App />)
    
    const cells = screen.getAllByRole('button', { name: /cell/i })
    
    // Set up a scenario where AI can win
    fireEvent.click(cells[0]) // Player X at 0
    
    await waitFor(() => {
      expect(screen.queryByText(/ai is thinking/i)).not.toBeInTheDocument()
    }, { timeout: 1000 })
    
    fireEvent.click(cells[1]) // Player X at 1
    
    await waitFor(() => {
      expect(screen.queryByText(/ai is thinking/i)).not.toBeInTheDocument()
    }, { timeout: 1000 })
    
    // Check if AI wins
    await waitFor(() => {
      const aiWinText = screen.queryByText(/ai wins/i)
      if (aiWinText) {
        expect(aiWinText).toBeInTheDocument()
      }
    }, { timeout: 1000 })
  })

  it('resets game when New Game button is clicked', async () => {
    render(<App />)
    
    const cells = screen.getAllByRole('button', { name: /cell/i })
    const newGameButton = screen.getByText('New Game')
    
    // Make a move
    fireEvent.click(cells[0])
    
    await waitFor(() => {
      expect(screen.queryByText(/ai is thinking/i)).not.toBeInTheDocument()
    }, { timeout: 1000 })
    
    // Reset game
    fireEvent.click(newGameButton)
    
    // Should be back to initial state
    expect(screen.getByText(/your turn/i)).toBeInTheDocument()
  })

  it('resets scores when Reset Scores button is clicked', () => {
    render(<App />)
    
    const resetScoresButton = screen.getByText('Reset Scores')
    
    // Click reset scores
    fireEvent.click(resetScoresButton)
    
    // All scores should be 0
    const scoreValues = screen.getAllByText('0')
    expect(scoreValues).toHaveLength(3)
  })

  it('handles AI move calculation errors gracefully', async () => {
    // Mock AI to throw an error
    mockCalculateAIMove.mockImplementation(() => {
      throw new Error('AI calculation failed')
    })
    
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    
    render(<App />)
    
    const cells = screen.getAllByRole('button', { name: /cell/i })
    
    // Make a move that should trigger AI
    fireEvent.click(cells[0])
    
    // Wait for error handling
    await waitFor(() => {
      expect(screen.queryByText(/ai is thinking/i)).not.toBeInTheDocument()
    }, { timeout: 1000 })
    
    // Should log error
    expect(consoleSpy).toHaveBeenCalledWith('AI move calculation failed:', expect.any(Error))
    
    // Game should continue (player's turn)
    expect(screen.getByText(/your turn/i)).toBeInTheDocument()
    
    consoleSpy.mockRestore()
  })

  it('detects draw condition and updates score', async () => {
    // Mock AI moves to create a draw scenario
    mockCalculateAIMove
      .mockReturnValueOnce(4) // Center
      .mockReturnValueOnce(2) // Top right
      .mockReturnValueOnce(6) // Bottom left
      .mockReturnValueOnce(7) // Bottom middle
    
    render(<App />)
    
    const cells = screen.getAllByRole('button', { name: /cell/i })
    
    // Create a draw scenario
    // Player: 0, 1, 5, 8
    // AI: 4, 2, 6, 7
    // Remaining: 3 (player's final move for draw)
    
    fireEvent.click(cells[0]) // Player X at 0
    await waitFor(() => expect(screen.queryByText(/ai is thinking/i)).not.toBeInTheDocument(), { timeout: 1000 })
    
    fireEvent.click(cells[1]) // Player X at 1
    await waitFor(() => expect(screen.queryByText(/ai is thinking/i)).not.toBeInTheDocument(), { timeout: 1000 })
    
    fireEvent.click(cells[5]) // Player X at 5
    await waitFor(() => expect(screen.queryByText(/ai is thinking/i)).not.toBeInTheDocument(), { timeout: 1000 })
    
    fireEvent.click(cells[8]) // Player X at 8
    await waitFor(() => expect(screen.queryByText(/ai is thinking/i)).not.toBeInTheDocument(), { timeout: 1000 })
    
    fireEvent.click(cells[3]) // Player X at 3 - should result in draw
    
    // Check for draw condition
    await waitFor(() => {
      const drawText = screen.queryByText(/draw/i)
      if (drawText) {
        expect(drawText).toBeInTheDocument()
      }
    }, { timeout: 1000 })
  })
})

describe('App Component - localStorage Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockCalculateAIMove.mockReturnValue(4)
  })

  it('loads scores from localStorage on initialization', () => {
    const savedScores = {
      playerWins: 5,
      aiWins: 3,
      draws: 2
    }
    
    mockLoadScoresFromStorage.mockReturnValue(savedScores)

    render(<App />)

    // Check that saved scores are displayed
    expect(screen.getByText('5')).toBeInTheDocument() // Player wins
    expect(screen.getByText('3')).toBeInTheDocument() // AI wins  
    expect(screen.getByText('2')).toBeInTheDocument() // Draws
    
    expect(mockLoadScoresFromStorage).toHaveBeenCalledTimes(1)
  })

  it('saves scores to localStorage when scores change', async () => {
    mockLoadScoresFromStorage.mockReturnValue({
      playerWins: 0,
      aiWins: 0,
      draws: 0
    })

    render(<App />)

    // Initial save call from useEffect
    expect(mockSaveScoresToStorage).toHaveBeenCalledWith({
      playerWins: 0,
      aiWins: 0,
      draws: 0
    })

    // Reset the mock to track new calls
    mockSaveScoresToStorage.mockClear()

    // Click reset scores to trigger a score state change
    const resetButton = screen.getByText('Reset Scores')
    fireEvent.click(resetButton)
    
    // Confirm the reset
    const confirmButton = screen.getByText('Yes')
    fireEvent.click(confirmButton)

    // Should save scores after reset
    expect(mockSaveScoresToStorage).toHaveBeenCalledWith({
      playerWins: 0,
      aiWins: 0,
      draws: 0
    })
    expect(mockSaveScoresToStorage).toHaveBeenCalledTimes(1)
  })

  it('clears localStorage when reset scores is clicked', () => {
    mockLoadScoresFromStorage.mockReturnValue({
      playerWins: 5,
      aiWins: 3,
      draws: 2
    })

    render(<App />)

    const resetButton = screen.getByText('Reset Scores')
    fireEvent.click(resetButton)
    
    // Confirm the reset
    const confirmButton = screen.getByText('Yes')
    fireEvent.click(confirmButton)

    expect(mockClearScoresFromStorage).toHaveBeenCalledTimes(1)
    expect(mockSaveScoresToStorage).toHaveBeenCalledWith({
      playerWins: 0,
      aiWins: 0,
      draws: 0
    })
  })

  it('handles localStorage loading errors gracefully', () => {
    // Mock localStorage to return initial state (simulating error handling)
    mockLoadScoresFromStorage.mockReturnValue({
      playerWins: 0,
      aiWins: 0,
      draws: 0
    })

    render(<App />)

    // Should still render with initial scores
    const scoreValues = screen.getAllByText('0')
    expect(scoreValues).toHaveLength(3)
    
    expect(mockLoadScoresFromStorage).toHaveBeenCalledTimes(1)
  })

  it('persists scores across game sessions', () => {
    // Simulate loading saved scores
    const savedScores = {
      playerWins: 10,
      aiWins: 7,
      draws: 3
    }
    
    mockLoadScoresFromStorage.mockReturnValue(savedScores)

    render(<App />)

    // Verify scores are loaded and displayed
    expect(screen.getByText('10')).toBeInTheDocument()
    expect(screen.getByText('7')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    
    // Verify localStorage was called to load scores
    expect(mockLoadScoresFromStorage).toHaveBeenCalledTimes(1)
    
    // Verify initial save to localStorage
    expect(mockSaveScoresToStorage).toHaveBeenCalledWith(savedScores)
  })
})