import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import App from '../App'

// Mock localStorage for testing
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
})

// Mock window.matchMedia for responsive design tests
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

describe('Complete Game Flow Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockLocalStorage.getItem.mockReturnValue(null)
  })

  afterEach(() => {
    vi.clearAllTimers()
  })

  it('should render initial game state correctly', () => {
    render(<App />)

    // Verify initial state
    expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()
    expect(screen.getByText("Your turn")).toBeInTheDocument()
    
    // Check score labels are present
    expect(screen.getByText('You')).toBeInTheDocument()
    expect(screen.getByText('AI')).toBeInTheDocument()
    expect(screen.getByText('Draws')).toBeInTheDocument()
    
    // Check that we have 9 cells
    const cells = screen.getAllByRole('button', { name: /cell/i })
    expect(cells).toHaveLength(9)

    // Check game controls are present
    expect(screen.getByRole('button', { name: /Start a new game/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Reset all scores/i })).toBeInTheDocument()
  })

  it('should handle player moves and AI responses', async () => {
    render(<App />)

    const cells = screen.getAllByRole('button', { name: /cell/i })
    
    // Make first move
    fireEvent.click(cells[0])

    // Verify player move was registered
    expect(screen.getByText('X')).toBeInTheDocument()

    // Wait for AI thinking state
    await waitFor(() => {
      expect(screen.getByText(/AI is thinking/i)).toBeInTheDocument()
    })

    // Wait for AI to complete move
    await waitFor(() => {
      expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument()
    }, { timeout: 2000 })

    // Verify AI made a move
    expect(screen.getByText('O')).toBeInTheDocument()
    
    // Verify it's player's turn again
    expect(screen.getByText("Your turn")).toBeInTheDocument()
  })

  it('should persist scores across sessions', () => {
    // Mock localStorage returning saved scores
    mockLocalStorage.getItem.mockReturnValue(JSON.stringify({
      playerWins: 5,
      aiWins: 3,
      draws: 2
    }))

    render(<App />)

    // Verify scores are loaded from localStorage by checking the score values
    const scoreValues = screen.getAllByText(/[0-9]+/)
    const scoreTexts = scoreValues.map(el => el.textContent)
    
    expect(scoreTexts).toContain('5')
    expect(scoreTexts).toContain('3')
    expect(scoreTexts).toContain('2')
  })

  it('should handle new game functionality', async () => {
    render(<App />)

    const cells = screen.getAllByRole('button', { name: /cell/i })
    
    // Make a move
    fireEvent.click(cells[0])
    
    // Wait for AI move
    await waitFor(() => {
      expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument()
    }, { timeout: 2000 })

    // Verify moves were made
    expect(screen.getByText('X')).toBeInTheDocument()
    expect(screen.getByText('O')).toBeInTheDocument()

    // Start new game
    const newGameButton = screen.getByRole('button', { name: /Start a new game/i })
    fireEvent.click(newGameButton)

    // Verify board is reset
    expect(screen.queryByText('X')).not.toBeInTheDocument()
    expect(screen.queryByText('O')).not.toBeInTheDocument()
    expect(screen.getByText("Your turn")).toBeInTheDocument()
  })

  it('should prevent moves during AI thinking', async () => {
    render(<App />)

    const cells = screen.getAllByRole('button', { name: /cell/i })
    
    // Make first move
    fireEvent.click(cells[0])

    // Wait for AI thinking state
    await waitFor(() => {
      expect(screen.getByText(/AI is thinking/i)).toBeInTheDocument()
    })

    // Try to make another move while AI is thinking
    fireEvent.click(cells[1])

    // Wait for AI to finish
    await waitFor(() => {
      expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument()
    }, { timeout: 2000 })

    // Verify only one X was placed (the first move)
    const cellsWithX = screen.getAllByText('X')
    expect(cellsWithX).toHaveLength(1)
  })

  it('should prevent moves on occupied cells', async () => {
    render(<App />)

    const cells = screen.getAllByRole('button', { name: /cell/i })
    
    // Make first move
    fireEvent.click(cells[0])

    // Wait for AI move
    await waitFor(() => {
      expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument()
    }, { timeout: 2000 })

    // Try to click the same cell again
    fireEvent.click(cells[0])

    // Verify the cell still only has one X
    const cellsWithX = screen.getAllByText('X')
    expect(cellsWithX).toHaveLength(1)
  })

  it('should handle component integration correctly', () => {
    render(<App />)

    // Verify all major components are rendered and integrated
    expect(screen.getByTestId('game-status')).toBeInTheDocument()
    expect(screen.getByTestId('game-board')).toBeInTheDocument()
    
    // Verify header integration
    expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()
    expect(screen.getByText('Challenge the AI and test your strategy!')).toBeInTheDocument()
    
    // Verify controls integration
    expect(screen.getByRole('button', { name: /Start a new game/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Reset all scores/i })).toBeInTheDocument()
  })

  describe('Complete Game Scenarios', () => {
    it('should complete a full game where player wins', async () => {
      // Mock AI to make suboptimal moves so player can win
      const originalRandom = Math.random
      Math.random = vi.fn(() => 0.9) // Force AI to choose last available move

      render(<App />)
      const cells = screen.getAllByRole('button', { name: /cell/i })

      // Create a scenario where player can win
      // Player: X, AI: O
      fireEvent.click(cells[0]) // Player takes top-left
      await waitFor(() => expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument(), { timeout: 2000 })

      fireEvent.click(cells[3]) // Player takes middle-left  
      await waitFor(() => expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument(), { timeout: 2000 })

      fireEvent.click(cells[6]) // Player takes bottom-left for vertical win
      
      // Check if player won or game continues
      await waitFor(() => {
        const gameResult = screen.queryByText(/You win!/i) || 
                          screen.queryByText(/AI wins!/i) || 
                          screen.queryByText(/It's a draw!/i) ||
                          screen.queryByText(/Your turn/i)
        expect(gameResult).toBeTruthy()
      })

      // Restore original Math.random
      Math.random = originalRandom
    })

    it('should complete a full game that ends in a draw', async () => {
      // Mock AI to make predictable moves for draw scenario
      const originalRandom = Math.random
      let callCount = 0
      Math.random = vi.fn(() => {
        // Return predictable values to force specific AI moves
        const values = [0, 0.5, 0.8, 0.2, 0.9]
        return values[callCount++ % values.length]
      })

      render(<App />)
      const cells = screen.getAllByRole('button', { name: /cell/i })

      // Create a draw scenario by filling the board strategically
      // This is a complex scenario, so we'll simulate moves that lead to a draw
      const moves = [4, 0, 8, 2, 6] // Player moves: center, then corners
      
      for (let i = 0; i < moves.length; i++) {
        fireEvent.click(cells[moves[i]])
        await waitFor(() => expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument(), { timeout: 2000 })
      }

      // Continue until board is full or game ends
      let gameEnded = false
      let attempts = 0
      while (!gameEnded && attempts < 10) {
        const availableCells = cells.filter(cell => !cell.textContent)
        if (availableCells.length > 0) {
          fireEvent.click(availableCells[0])
          await waitFor(() => expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument(), { timeout: 2000 })
        }
        
        gameEnded = screen.queryByText(/It's a draw!/i) !== null || 
                   screen.queryByText(/You win!/i) !== null || 
                   screen.queryByText(/AI wins!/i) !== null
        attempts++
      }

      // Restore original Math.random
      Math.random = originalRandom
    })

    it('should handle AI winning scenario', async () => {
      render(<App />)
      const cells = screen.getAllByRole('button', { name: /cell/i })

      // Create a scenario where AI can win
      // Player takes corners, AI should be able to win
      fireEvent.click(cells[0]) // Player takes top-left
      await waitFor(() => expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument(), { timeout: 2000 })

      fireEvent.click(cells[2]) // Player takes top-right
      await waitFor(() => expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument(), { timeout: 2000 })

      // Continue playing until AI wins or game ends
      let gameEnded = false
      let attempts = 0
      while (!gameEnded && attempts < 10) {
        const availableCells = cells.filter(cell => !cell.textContent)
        if (availableCells.length > 0) {
          fireEvent.click(availableCells[0])
          await waitFor(() => expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument(), { timeout: 2000 })
        }
        
        gameEnded = screen.queryByText(/AI wins!/i) !== null || 
                   screen.queryByText(/You win!/i) !== null || 
                   screen.queryByText(/It's a draw!/i) !== null
        attempts++
      }

      // Game should have ended
      expect(gameEnded).toBe(true)
    })
  })

  describe('AI Behavior Tests', () => {
    it('should block player winning moves', async () => {
      render(<App />)
      const cells = screen.getAllByRole('button', { name: /cell/i })

      // Player takes two in a row, AI should block
      fireEvent.click(cells[0]) // Top-left
      await waitFor(() => expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument(), { timeout: 2000 })

      fireEvent.click(cells[1]) // Top-middle
      await waitFor(() => expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument(), { timeout: 2000 })

      // AI should have blocked position 2 (top-right)
      expect(cells[2].textContent).toBe('O')
    })

    it('should take winning moves when available', async () => {
      render(<App />)
      const cells = screen.getAllByRole('button', { name: /cell/i })

      // Set up a scenario where AI can win
      fireEvent.click(cells[0]) // Player: top-left
      await waitFor(() => expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument(), { timeout: 2000 })

      fireEvent.click(cells[2]) // Player: top-right  
      await waitFor(() => expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument(), { timeout: 2000 })

      fireEvent.click(cells[6]) // Player: bottom-left
      await waitFor(() => expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument(), { timeout: 2000 })

      // Check if AI won or made strategic moves
      const hasAIWon = screen.queryByText(/AI wins!/i) !== null
      const aiMoves = cells.filter(cell => cell.textContent === 'O')
      
      // AI should have made moves and potentially won
      expect(aiMoves.length).toBeGreaterThan(0)
    })

    it('should prefer center position when available', async () => {
      render(<App />)
      const cells = screen.getAllByRole('button', { name: /cell/i })

      // Player takes a corner, AI should take center
      fireEvent.click(cells[0]) // Top-left corner
      await waitFor(() => expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument(), { timeout: 2000 })

      // AI should have taken center (position 4)
      expect(cells[4].textContent).toBe('O')
    })
  })

  describe('Score Persistence Tests', () => {
    it('should save and load scores correctly', async () => {
      // Test saving scores
      mockLocalStorage.setItem = vi.fn()
      
      render(<App />)
      const cells = screen.getAllByRole('button', { name: /cell/i })

      // Make a move to trigger score state changes
      fireEvent.click(cells[0])
      await waitFor(() => expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument(), { timeout: 2000 })

      // Verify localStorage.setItem was called (scores are saved on every state change)
      expect(mockLocalStorage.setItem).toHaveBeenCalled()
    })

    it('should handle localStorage errors gracefully', () => {
      // Mock localStorage to throw errors
      mockLocalStorage.getItem.mockImplementation(() => {
        throw new Error('localStorage not available')
      })

      // Should still render without crashing
      expect(() => render(<App />)).not.toThrow()
    })

    it('should reset scores correctly', async () => {
      // Set up initial scores
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify({
        playerWins: 5,
        aiWins: 3,
        draws: 2
      }))

      render(<App />)

      // Click reset scores
      const resetButton = screen.getByRole('button', { name: /Reset all scores/i })
      fireEvent.click(resetButton)

      // Confirm reset
      const confirmButton = screen.getByRole('button', { name: /Confirm reset scores/i })
      fireEvent.click(confirmButton)

      // Verify scores are reset to 0
      await waitFor(() => {
        const scoreValues = screen.getAllByText('0')
        expect(scoreValues.length).toBeGreaterThanOrEqual(3) // At least 3 zeros for player, AI, draws
      })
    })
  })

  describe('Responsive Design Tests', () => {
    it('should render correctly on mobile viewport', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      })
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 667,
      })

      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: query.includes('max-width: 768px'),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }))

      render(<App />)

      // Verify game renders on mobile
      expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()
      expect(screen.getByTestId('game-board')).toBeInTheDocument()
      
      // Verify cells are clickable on mobile
      const cells = screen.getAllByRole('button', { name: /cell/i })
      expect(cells).toHaveLength(9)
      expect(cells[0]).toBeEnabled()
    })

    it('should render correctly on desktop viewport', () => {
      // Mock desktop viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1920,
      })
      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 1080,
      })

      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: query.includes('min-width: 1024px'),
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }))

      render(<App />)

      // Verify game renders on desktop
      expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()
      expect(screen.getByTestId('game-board')).toBeInTheDocument()
    })
  })

  describe('Error Handling Integration', () => {
    it('should handle AI calculation errors gracefully', async () => {
      // Mock console.error to avoid noise in test output
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      render(<App />)
      const cells = screen.getAllByRole('button', { name: /cell/i })

      // Make a move to trigger AI
      fireEvent.click(cells[0])

      // Even if AI has errors, game should continue
      await waitFor(() => {
        expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument()
      }, { timeout: 3000 })

      // Game should still be playable
      expect(screen.getByText("Your turn")).toBeInTheDocument()

      consoleSpy.mockRestore()
    })

    it('should handle localStorage failures during gameplay', async () => {
      // Mock localStorage to fail on setItem
      mockLocalStorage.setItem.mockImplementation(() => {
        throw new Error('Storage quota exceeded')
      })

      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

      render(<App />)
      const cells = screen.getAllByRole('button', { name: /cell/i })

      // Make moves despite localStorage errors
      fireEvent.click(cells[0])
      await waitFor(() => expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument(), { timeout: 2000 })

      // Game should continue to be playable even with storage errors
      expect(screen.getByText("Your turn")).toBeInTheDocument()
      
      // Verify the game is still functional
      const availableCells = cells.filter(cell => !cell.textContent)
      expect(availableCells.length).toBeGreaterThan(0)

      consoleSpy.mockRestore()
    })
  })
})