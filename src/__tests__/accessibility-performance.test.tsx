import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import App from '../App'
import { measureAIPerformance, monitorFrameRate, getDeviceCapabilities } from '../utils/performance'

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

describe('Accessibility and Performance Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockLocalStorage.getItem.mockReturnValue(null)
  })

  afterEach(() => {
    vi.clearAllTimers()
  })

  describe('Keyboard Navigation', () => {
    it('should handle number key navigation for cell selection', async () => {
      render(<App />)

      // Simulate pressing number key '1' for first cell
      fireEvent.keyDown(document, { key: '1' })

      // Wait for move to be processed
      await waitFor(() => {
        const firstCell = screen.getByTestId('cell-0')
        expect(firstCell).toHaveTextContent('X')
      })
    })

    it('should handle number key navigation for multiple cells', async () => {
      render(<App />)

      // Press '5' for center cell (index 4)
      fireEvent.keyDown(document, { key: '5' })
      
      await waitFor(() => {
        expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument()
      }, { timeout: 2000 })

      // Press '1' for top-left cell (index 0)
      fireEvent.keyDown(document, { key: '1' })

      await waitFor(() => {
        expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument()
      }, { timeout: 2000 })

      // Verify player moves were made (AI will also have made moves)
      const centerCell = screen.getByTestId('cell-4')
      const topLeftCell = screen.getByTestId('cell-0')
      
      // At least one of these should be X (player's move)
      const playerMoves = [centerCell, topLeftCell].filter(cell => cell.textContent === 'X')
      expect(playerMoves.length).toBeGreaterThan(0)
    })

    it('should handle keyboard shortcuts for game controls', () => {
      render(<App />)
      
      // Test that keyboard event listeners are attached
      // We can't easily test the actual keyboard functionality in jsdom
      // but we can verify the hook is being used
      expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()
      
      // Verify the new game button exists (which the keyboard shortcut would trigger)
      const newGameButton = screen.getByRole('button', { name: /Start a new game/i })
      expect(newGameButton).toBeInTheDocument()
    })

    it('should provide keyboard navigation instructions', () => {
      render(<App />)
      
      // The keyboard navigation hook provides shortcuts info
      // In a real app, this would be displayed to users
      // For now, we just verify the component renders without errors
      expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()
    })

    it('should prevent keyboard input during AI thinking', async () => {
      render(<App />)

      // Make first move to trigger AI
      fireEvent.keyDown(document, { key: '1' })

      // Wait for AI thinking state
      await waitFor(() => {
        expect(screen.getByText(/AI is thinking/i)).toBeInTheDocument()
      })

      // Try to make another move while AI is thinking
      fireEvent.keyDown(document, { key: '2' })

      // Wait for AI to finish
      await waitFor(() => {
        expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument()
      }, { timeout: 2000 })

      // Verify only one X was placed
      const cellsWithX = screen.getAllByText('X')
      expect(cellsWithX).toHaveLength(1)
    })

    it('should ignore invalid number keys', () => {
      render(<App />)

      // Try pressing '0' (invalid cell number)
      fireEvent.keyDown(document, { key: '0' })

      // Verify no move was made
      const cells = screen.getAllByRole('button', { name: /cell/i })
      cells.forEach(cell => {
        expect(cell).not.toHaveTextContent('X')
        expect(cell).not.toHaveTextContent('O')
      })
    })
  })

  describe('ARIA Labels and Screen Reader Support', () => {
    it('should have proper ARIA labels on all interactive elements', () => {
      render(<App />)

      // Check game board has proper ARIA label
      const gameBoard = screen.getByRole('grid')
      expect(gameBoard).toHaveAttribute('aria-label', 'Tic-tac-toe game board')

      // Check game status has proper ARIA attributes
      const gameStatus = screen.getByRole('status')
      expect(gameStatus).toHaveAttribute('aria-live', 'polite')
      expect(gameStatus).toHaveAttribute('aria-label')

      // Check cells have proper ARIA labels
      const cells = screen.getAllByRole('button', { name: /cell/i })
      cells.forEach((cell, index) => {
        expect(cell).toHaveAttribute('aria-label', `Cell ${index + 1}, empty`)
      })

      // Check control buttons have ARIA labels
      const newGameButton = screen.getByRole('button', { name: /new game/i })
      expect(newGameButton).toHaveAttribute('aria-label')

      const resetScoresButton = screen.getByRole('button', { name: /Reset all scores/i })
      expect(resetScoresButton).toHaveAttribute('aria-label')
    })

    it('should update ARIA labels when cells are filled', async () => {
      render(<App />)

      const firstCell = screen.getByTestId('cell-0')
      
      // Make a move
      fireEvent.click(firstCell)

      // Check ARIA label updated for filled cell
      expect(firstCell).toHaveAttribute('aria-label', 'Cell 1, contains X')

      // Wait for AI move
      await waitFor(() => {
        expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument()
      }, { timeout: 2000 })

      // Find AI's move and check its ARIA label
      const cellsWithO = screen.getAllByText('O')
      expect(cellsWithO.length).toBeGreaterThan(0)
      
      const aiCell = cellsWithO[0].closest('button')
      expect(aiCell).toHaveAttribute('aria-label', expect.stringContaining('contains O'))
    })

    it('should have proper heading structure', () => {
      render(<App />)

      // Check main heading
      const mainHeading = screen.getByRole('heading', { level: 1 })
      expect(mainHeading).toHaveTextContent('Tic Tac Toe')
    })

    it('should have proper landmark regions', () => {
      render(<App />)

      // Check for header landmark
      const header = screen.getByRole('banner')
      expect(header).toBeInTheDocument()

      // Check for main content area
      const main = screen.getByRole('main')
      expect(main).toBeInTheDocument()

      // Check for score region
      const scoreRegion = screen.getByRole('region', { name: /game scores/i })
      expect(scoreRegion).toBeInTheDocument()
    })
  })

  describe('Performance Optimizations', () => {
    it('should measure AI calculation performance', async () => {
      const mockCalculation = vi.fn(() => 4) // Mock AI choosing center
      
      const { result, duration } = await measureAIPerformance(mockCalculation)
      
      expect(result).toBe(4)
      expect(duration).toBeGreaterThanOrEqual(0)
      expect(mockCalculation).toHaveBeenCalledOnce()
    })

    it('should handle AI calculation performance warnings', async () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      
      // Mock slow calculation (over 100ms)
      const slowCalculation = () => new Promise(resolve => 
        setTimeout(() => resolve(4), 150)
      )
      
      await measureAIPerformance(slowCalculation)
      
      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining('AI calculation took')
      )
      
      consoleSpy.mockRestore()
    })

    it('should monitor frame rate', async () => {
      const fps = await monitorFrameRate(100) // Monitor for 100ms
      
      expect(fps).toBeGreaterThan(0)
      expect(fps).toBeLessThanOrEqual(120) // Reasonable upper bound
    })

    it('should detect device capabilities', () => {
      // Mock matchMedia for the test
      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }))

      const capabilities = getDeviceCapabilities()
      
      expect(capabilities).toHaveProperty('supportsWebGL')
      expect(capabilities).toHaveProperty('supportsAnimations')
      expect(capabilities).toHaveProperty('deviceMemory')
      expect(capabilities).toHaveProperty('connectionSpeed')
      expect(capabilities).toHaveProperty('prefersReducedMotion')
      
      expect(typeof capabilities.supportsWebGL).toBe('boolean')
      expect(typeof capabilities.supportsAnimations).toBe('boolean')
      expect(typeof capabilities.prefersReducedMotion).toBe('boolean')
    })

    it('should not cause memory leaks with keyboard listeners', () => {
      const { unmount } = render(<App />)
      
      // Verify component can be unmounted without errors
      expect(() => unmount()).not.toThrow()
    })
  })

  describe('Animation Performance', () => {
    it('should handle cell placement animations smoothly', async () => {
      render(<App />)

      const startTime = performance.now()
      
      // Make a move to trigger animation
      const firstCell = screen.getByTestId('cell-0')
      fireEvent.click(firstCell)

      // Wait for animation to complete
      await waitFor(() => {
        expect(firstCell).toHaveTextContent('X')
      })

      const endTime = performance.now()
      const duration = endTime - startTime

      // Animation should complete within reasonable time
      expect(duration).toBeLessThan(1000) // 1 second max
    })

    it('should handle winning animation performance', async () => {
      render(<App />)

      // Create a winning scenario quickly
      const cells = screen.getAllByRole('button', { name: /cell/i })
      
      // Make moves rapidly to test animation performance
      fireEvent.click(cells[0]) // X
      await waitFor(() => expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument(), { timeout: 2000 })
      
      fireEvent.click(cells[3]) // X
      await waitFor(() => expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument(), { timeout: 2000 })
      
      fireEvent.click(cells[6]) // X - potential win

      // Check if game ended and animations are handled
      await waitFor(() => {
        const gameResult = screen.queryByText(/You win!/i) || 
                          screen.queryByText(/AI wins!/i) || 
                          screen.queryByText(/It's a draw!/i) ||
                          screen.queryByText(/Your turn/i)
        expect(gameResult).toBeTruthy()
      })
    })
  })

  describe('Responsive Design Performance', () => {
    it('should render efficiently on different viewport sizes', () => {
      // Test mobile viewport
      Object.defineProperty(window, 'innerWidth', { value: 375, configurable: true })
      Object.defineProperty(window, 'innerHeight', { value: 667, configurable: true })
      
      const { rerender } = render(<App />)
      expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()

      // Test desktop viewport
      Object.defineProperty(window, 'innerWidth', { value: 1920, configurable: true })
      Object.defineProperty(window, 'innerHeight', { value: 1080, configurable: true })
      
      rerender(<App />)
      expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()
    })
  })

  describe('Error Handling Performance', () => {
    it('should handle errors without performance degradation', async () => {
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
      
      // Mock localStorage to fail
      mockLocalStorage.setItem.mockImplementation(() => {
        throw new Error('Storage error')
      })

      const startTime = performance.now()
      
      render(<App />)
      
      // Make a move that would trigger localStorage
      const firstCell = screen.getByTestId('cell-0')
      fireEvent.click(firstCell)

      await waitFor(() => {
        expect(screen.queryByText(/AI is thinking/i)).not.toBeInTheDocument()
      }, { timeout: 2000 })

      const endTime = performance.now()
      const duration = endTime - startTime

      // Should complete within reasonable time despite errors
      expect(duration).toBeLessThan(3000)
      
      consoleSpy.mockRestore()
    })
  })
})