import { describe, it, expect, beforeEach, vi } from 'vitest'
import { 
  saveScoresToStorage, 
  loadScoresFromStorage, 
  clearScoresFromStorage, 
  isLocalStorageAvailable 
} from '../localStorage'
import { ScoreState } from '../../types/game'
import { INITIAL_SCORE_STATE } from '../../constants/game'

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {}

  return {
    getItem: vi.fn((key: string) => store[key] || null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key]
    }),
    clear: vi.fn(() => {
      store = {}
    })
  }
})()

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
})

describe('localStorage utilities', () => {
  beforeEach(() => {
    localStorageMock.clear()
    vi.clearAllMocks()
  })

  describe('saveScoresToStorage', () => {
    it('saves score state to localStorage', () => {
      const scoreState: ScoreState = {
        playerWins: 5,
        aiWins: 3,
        draws: 2
      }

      saveScoresToStorage(scoreState)

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'tic-tac-toe-scores',
        JSON.stringify(scoreState)
      )
    })

    it('handles localStorage errors gracefully', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('Storage quota exceeded')
      })

      const scoreState: ScoreState = {
        playerWins: 1,
        aiWins: 1,
        draws: 0
      }

      // Should not throw
      expect(() => saveScoresToStorage(scoreState)).not.toThrow()
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Failed to save scores to localStorage:',
        expect.any(Error)
      )

      consoleSpy.mockRestore()
    })
  })

  describe('loadScoresFromStorage', () => {
    it('loads valid score state from localStorage', () => {
      const scoreState: ScoreState = {
        playerWins: 7,
        aiWins: 4,
        draws: 1
      }

      localStorageMock.getItem.mockReturnValue(JSON.stringify(scoreState))

      const result = loadScoresFromStorage()

      expect(result).toEqual(scoreState)
      expect(localStorageMock.getItem).toHaveBeenCalledWith('tic-tac-toe-scores')
    })

    it('returns initial state when no data exists', () => {
      localStorageMock.getItem.mockReturnValue(null)

      const result = loadScoresFromStorage()

      expect(result).toEqual(INITIAL_SCORE_STATE)
    })

    it('returns initial state for invalid JSON', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      localStorageMock.getItem.mockReturnValue('invalid json')

      const result = loadScoresFromStorage()

      expect(result).toEqual(INITIAL_SCORE_STATE)
      expect(consoleSpy).toHaveBeenCalledWith(
        'Failed to load scores from localStorage:',
        expect.any(Error)
      )

      consoleSpy.mockRestore()
    })

    it('returns initial state for invalid data structure', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      
      // Test various invalid data structures
      const invalidData = [
        { playerWins: 'invalid' }, // wrong type
        { playerWins: 5 }, // missing fields
        { playerWins: -1, aiWins: 0, draws: 0 }, // negative values
        null,
        'string',
        123
      ]

      invalidData.forEach(data => {
        localStorageMock.getItem.mockReturnValue(JSON.stringify(data))
        
        const result = loadScoresFromStorage()
        
        expect(result).toEqual(INITIAL_SCORE_STATE)
      })

      expect(consoleSpy).toHaveBeenCalledWith(
        'Invalid score data in localStorage, using initial state'
      )

      consoleSpy.mockRestore()
    })

    it('handles localStorage access errors', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      localStorageMock.getItem.mockImplementation(() => {
        throw new Error('localStorage not available')
      })

      const result = loadScoresFromStorage()

      expect(result).toEqual(INITIAL_SCORE_STATE)
      expect(consoleSpy).toHaveBeenCalledWith(
        'Failed to load scores from localStorage:',
        expect.any(Error)
      )

      consoleSpy.mockRestore()
    })
  })

  describe('clearScoresFromStorage', () => {
    it('removes scores from localStorage', () => {
      clearScoresFromStorage()

      expect(localStorageMock.removeItem).toHaveBeenCalledWith('tic-tac-toe-scores')
    })

    it('handles localStorage errors gracefully', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      localStorageMock.removeItem.mockImplementation(() => {
        throw new Error('localStorage not available')
      })

      // Should not throw
      expect(() => clearScoresFromStorage()).not.toThrow()
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Failed to clear scores from localStorage:',
        expect.any(Error)
      )

      consoleSpy.mockRestore()
    })
  })

  describe('isLocalStorageAvailable', () => {
    it('returns true when localStorage is available', () => {
      // Reset mocks to normal behavior
      localStorageMock.setItem.mockImplementation((key: string, value: string) => {
        // Normal implementation
      })
      localStorageMock.removeItem.mockImplementation((key: string) => {
        // Normal implementation
      })

      const result = isLocalStorageAvailable()
      expect(result).toBe(true)
    })

    it('returns false when localStorage throws errors', () => {
      localStorageMock.setItem.mockImplementation(() => {
        throw new Error('localStorage not available')
      })

      const result = isLocalStorageAvailable()
      expect(result).toBe(false)
    })
  })
})