import { ScoreState } from '../types/game'
import { INITIAL_SCORE_STATE } from '../constants/game'

const SCORE_STORAGE_KEY = 'tic-tac-toe-scores'

/**
 * Save score state to localStorage with error handling
 * @param scoreState - Current score state to save
 */
export function saveScoresToStorage(scoreState: ScoreState): void {
  try {
    const serializedScores = JSON.stringify(scoreState)
    localStorage.setItem(SCORE_STORAGE_KEY, serializedScores)
  } catch (error) {
    console.warn('Failed to save scores to localStorage:', error)
  }
}

/**
 * Load score state from localStorage with error handling and validation
 * @returns Loaded score state or initial state if loading fails
 */
export function loadScoresFromStorage(): ScoreState {
  try {
    const serializedScores = localStorage.getItem(SCORE_STORAGE_KEY)
    
    if (serializedScores === null) {
      return INITIAL_SCORE_STATE
    }

    const parsedScores = JSON.parse(serializedScores)
    
    // Validate the loaded data structure
    if (
      typeof parsedScores === 'object' &&
      parsedScores !== null &&
      typeof parsedScores.playerWins === 'number' &&
      typeof parsedScores.aiWins === 'number' &&
      typeof parsedScores.draws === 'number' &&
      parsedScores.playerWins >= 0 &&
      parsedScores.aiWins >= 0 &&
      parsedScores.draws >= 0
    ) {
      return parsedScores as ScoreState
    } else {
      console.warn('Invalid score data in localStorage, using initial state')
      return INITIAL_SCORE_STATE
    }
  } catch (error) {
    console.warn('Failed to load scores from localStorage:', error)
    return INITIAL_SCORE_STATE
  }
}

/**
 * Clear all scores from localStorage
 */
export function clearScoresFromStorage(): void {
  try {
    localStorage.removeItem(SCORE_STORAGE_KEY)
  } catch (error) {
    console.warn('Failed to clear scores from localStorage:', error)
  }
}

/**
 * Check if localStorage is available in the current environment
 * @returns True if localStorage is available, false otherwise
 */
export function isLocalStorageAvailable(): boolean {
  try {
    const testKey = '__localStorage_test__'
    localStorage.setItem(testKey, 'test')
    localStorage.removeItem(testKey)
    return true
  } catch {
    return false
  }
}