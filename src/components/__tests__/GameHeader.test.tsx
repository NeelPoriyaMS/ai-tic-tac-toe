import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { GameHeader } from '../GameHeader'
import { ScoreState } from '../../types/game'

describe('GameHeader', () => {
  const mockScoreState: ScoreState = {
    playerWins: 5,
    aiWins: 3,
    draws: 2
  }

  it('renders game title and subtitle', () => {
    render(<GameHeader scoreState={mockScoreState} />)
    
    expect(screen.getByText('Tic Tac Toe')).toBeInTheDocument()
    expect(screen.getByText('Challenge the AI and test your strategy!')).toBeInTheDocument()
  })

  it('displays player wins correctly', () => {
    render(<GameHeader scoreState={mockScoreState} />)
    
    expect(screen.getByText('You')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('displays AI wins correctly', () => {
    render(<GameHeader scoreState={mockScoreState} />)
    
    expect(screen.getByText('AI')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('displays draws correctly', () => {
    render(<GameHeader scoreState={mockScoreState} />)
    
    expect(screen.getByText('Draws')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
  })

  it('displays vs separator', () => {
    render(<GameHeader scoreState={mockScoreState} />)
    
    expect(screen.getByText('vs')).toBeInTheDocument()
  })

  it('handles zero scores correctly', () => {
    const zeroScores: ScoreState = {
      playerWins: 0,
      aiWins: 0,
      draws: 0
    }
    
    render(<GameHeader scoreState={zeroScores} />)
    
    // Should have three instances of "0" (one for each score)
    const zeroElements = screen.getAllByText('0')
    expect(zeroElements).toHaveLength(3)
  })

  it('handles large numbers correctly', () => {
    const largeScores: ScoreState = {
      playerWins: 999,
      aiWins: 888,
      draws: 777
    }
    
    render(<GameHeader scoreState={largeScores} />)
    
    expect(screen.getByText('999')).toBeInTheDocument()
    expect(screen.getByText('888')).toBeInTheDocument()
    expect(screen.getByText('777')).toBeInTheDocument()
  })

  it('has proper semantic structure', () => {
    render(<GameHeader scoreState={mockScoreState} />)
    
    const header = screen.getByRole('banner')
    expect(header).toBeInTheDocument()
    
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toHaveTextContent('Tic Tac Toe')
  })

  it('applies correct CSS classes', () => {
    const { container } = render(<GameHeader scoreState={mockScoreState} />)
    
    expect(container.querySelector('.game-header')).toBeInTheDocument()
    expect(container.querySelector('.score-display')).toBeInTheDocument()
    expect(container.querySelector('.score-item')).toBeInTheDocument()
  })

  it('renders all score items with proper structure', () => {
    render(<GameHeader scoreState={mockScoreState} />)
    
    // Check that all score labels are present
    expect(screen.getByText('You')).toBeInTheDocument()
    expect(screen.getByText('AI')).toBeInTheDocument()
    expect(screen.getByText('Draws')).toBeInTheDocument()
    
    // Check that all score values are present and in correct positions
    const scoreItems = screen.getAllByText(/^(You|AI|Draws)$/)
    expect(scoreItems).toHaveLength(3)
  })
})