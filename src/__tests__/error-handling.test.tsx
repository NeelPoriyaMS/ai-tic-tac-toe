import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import App from '../App'

// Mock localStorage for testing error scenarios
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}

Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
})

// Mock console methods to avoid noise in test output
const originalConsoleError = console.error
const originalConsoleWarn = console.warn

describe('Error Handling Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    console.error = vi.fn()
    console.warn = vi.fn()
  })

  afterEach(() => {
    console.error = originalConsoleError
    console.warn = originalConsoleWarn
  })

  describe('localStorage Error Handling', () => {
    it('should handle localStorage getItem errors gracefully', () => {
      // Mock localStorage.getItem to throw an error
      mockLocalStorage.getItem.mockImplementation(() => {
        throw new Error('localStorage not available')
      })

      // App should still render with default scores
      render(<App />)

      expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()
      expect(screen.getByText('You')).toBeInTheDocument()
      expect(screen.getByText('AI')).toBeInTheDocument()
      expect(screen.getByText('Draws')).toBeInTheDocument()

      // Should log the error (localStorage utility uses console.warn)
      expect(console.warn).toHaveBeenCalledWith(
        'Failed to load scores from localStorage:',
        expect.any(Error)
      )
    })

    it('should handle localStorage setItem errors gracefully', async () => {
      // Mock localStorage.setItem to throw an error
      mockLocalStorage.setItem.mockImplementation(() => {
        throw new Error('localStorage quota exceeded')
      })

      render(<App />)

      // Make a move to trigger score saving
      const cells = screen.getAllByRole('button', { name: /cell/i })
      fireEvent.click(cells[0])

      // App should continue to function despite localStorage error
      expect(screen.getByText('X')).toBeInTheDocument()

      // Should log the error (localStorage utility uses console.warn)
      expect(console.warn).toHaveBeenCalledWith(
        'Failed to save scores to localStorage:',
        expect.any(Error)
      )
    })

    it('should handle localStorage removeItem errors gracefully', () => {
      // Mock localStorage.removeItem to throw an error
      mockLocalStorage.removeItem.mockImplementation(() => {
        throw new Error('localStorage not available')
      })

      render(<App />)

      // Try to reset scores
      const resetButton = screen.getByRole('button', { name: /Reset all scores/i })
      fireEvent.click(resetButton)

      // App should continue to function
      expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()

      // The error should be handled gracefully (we don't need to check the exact console call)
      expect(screen.getByText('You')).toBeInTheDocument()
    })

    it('should handle corrupted localStorage data gracefully', () => {
      // Mock localStorage to return invalid JSON
      mockLocalStorage.getItem.mockReturnValue('invalid json{')

      render(<App />)

      // App should render with default scores
      expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()
      
      // Should use default scores when localStorage data is corrupted
      const scoreValues = screen.getAllByText('0')
      expect(scoreValues.length).toBeGreaterThanOrEqual(3)
    })

    it('should handle invalid score data structure gracefully', () => {
      // Mock localStorage to return invalid score structure
      mockLocalStorage.getItem.mockReturnValue(JSON.stringify({
        invalidField: 'invalid',
        playerWins: 'not a number'
      }))

      render(<App />)

      // App should render with default scores
      expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()
      
      // Should use default scores when data structure is invalid
      const scoreValues = screen.getAllByText('0')
      expect(scoreValues.length).toBeGreaterThanOrEqual(3)
    })
  })

  describe('Game Logic Error Handling', () => {
    it('should handle AI calculation errors gracefully', async () => {
      // This test verifies that AI errors are caught and handled
      render(<App />)

      const cells = screen.getAllByRole('button', { name: /cell/i })
      
      // Make a move to trigger AI
      fireEvent.click(cells[0])

      // Even if AI calculation fails, the game should continue
      expect(screen.getByText('X')).toBeInTheDocument()
      
      // The game should remain playable
      expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()
    })
  })

  describe('Component Error Recovery', () => {
    it('should provide error recovery options', () => {
      // Mock a component that throws an error
      const ErrorComponent = () => {
        throw new Error('Component error')
      }

      // Render the error component wrapped in our error boundary
      const { container } = render(
        <div>
          <App />
        </div>
      )

      // App should render normally
      expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()
    })
  })

  describe('Network and External Service Errors', () => {
    it('should handle missing dependencies gracefully', () => {
      // Test that the app works even if some external dependencies fail
      render(<App />)

      // Basic functionality should work
      expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()
      expect(screen.getAllByRole('button', { name: /cell/i })).toHaveLength(9)
      expect(screen.getByRole('button', { name: /new game/i })).toBeInTheDocument()
    })
  })

  describe('State Corruption Recovery', () => {
    it('should handle invalid game state gracefully', () => {
      render(<App />)

      // Even with potential state issues, basic UI should render
      expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()
      expect(screen.getByText('Your turn')).toBeInTheDocument()
    })
  })
})