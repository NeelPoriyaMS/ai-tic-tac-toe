import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { GameControls } from '../GameControls'

describe('GameControls', () => {
  const mockOnNewGame = vi.fn()
  const mockOnResetScores = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders new game and reset scores buttons', () => {
    render(
      <GameControls 
        onNewGame={mockOnNewGame}
        onResetScores={mockOnResetScores}
      />
    )

    expect(screen.getByText('New Game')).toBeInTheDocument()
    expect(screen.getByText('Reset Scores')).toBeInTheDocument()
  })

  it('calls onNewGame when new game button is clicked', () => {
    render(
      <GameControls 
        onNewGame={mockOnNewGame}
        onResetScores={mockOnResetScores}
      />
    )

    fireEvent.click(screen.getByText('New Game'))
    expect(mockOnNewGame).toHaveBeenCalledTimes(1)
  })

  it('shows confirmation dialog when reset scores button is clicked', () => {
    render(
      <GameControls 
        onNewGame={mockOnNewGame}
        onResetScores={mockOnResetScores}
      />
    )

    fireEvent.click(screen.getByText('Reset Scores'))
    
    expect(screen.getByText('Reset all scores?')).toBeInTheDocument()
    expect(screen.getByText('Yes')).toBeInTheDocument()
    expect(screen.getByText('Cancel')).toBeInTheDocument()
    expect(screen.queryByText('Reset Scores')).not.toBeInTheDocument()
  })

  it('calls onResetScores when confirmation is accepted', () => {
    render(
      <GameControls 
        onNewGame={mockOnNewGame}
        onResetScores={mockOnResetScores}
      />
    )

    // Click reset scores to show confirmation
    fireEvent.click(screen.getByText('Reset Scores'))
    
    // Click yes to confirm
    fireEvent.click(screen.getByText('Yes'))
    
    expect(mockOnResetScores).toHaveBeenCalledTimes(1)
    expect(screen.queryByText('Reset all scores?')).not.toBeInTheDocument()
    expect(screen.getByText('Reset Scores')).toBeInTheDocument()
  })

  it('cancels reset scores when cancel button is clicked', () => {
    render(
      <GameControls 
        onNewGame={mockOnNewGame}
        onResetScores={mockOnResetScores}
      />
    )

    // Click reset scores to show confirmation
    fireEvent.click(screen.getByText('Reset Scores'))
    
    // Click cancel
    fireEvent.click(screen.getByText('Cancel'))
    
    expect(mockOnResetScores).not.toHaveBeenCalled()
    expect(screen.queryByText('Reset all scores?')).not.toBeInTheDocument()
    expect(screen.getByText('Reset Scores')).toBeInTheDocument()
  })

  it('has proper button types for form submission prevention', () => {
    render(
      <GameControls 
        onNewGame={mockOnNewGame}
        onResetScores={mockOnResetScores}
      />
    )

    const newGameButton = screen.getByText('New Game')
    const resetScoresButton = screen.getByText('Reset Scores')
    
    expect(newGameButton).toHaveAttribute('type', 'button')
    expect(resetScoresButton).toHaveAttribute('type', 'button')
  })

  it('maintains confirmation state correctly through multiple interactions', () => {
    render(
      <GameControls 
        onNewGame={mockOnNewGame}
        onResetScores={mockOnResetScores}
      />
    )

    // Show confirmation
    fireEvent.click(screen.getByText('Reset Scores'))
    expect(screen.getByText('Reset all scores?')).toBeInTheDocument()
    
    // Cancel
    fireEvent.click(screen.getByText('Cancel'))
    expect(screen.getByText('Reset Scores')).toBeInTheDocument()
    
    // Show confirmation again
    fireEvent.click(screen.getByText('Reset Scores'))
    expect(screen.getByText('Reset all scores?')).toBeInTheDocument()
    
    // Confirm this time
    fireEvent.click(screen.getByText('Yes'))
    expect(mockOnResetScores).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Reset Scores')).toBeInTheDocument()
  })
})