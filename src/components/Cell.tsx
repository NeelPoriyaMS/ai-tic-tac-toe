import React from 'react';
import { CellProps } from '../types/game';
import './Cell.css';

/**
 * Cell component representing a single cell in the tic-tac-toe grid
 * Handles click interactions, hover effects, and winning cell highlighting
 * Optimized with React.memo to prevent unnecessary re-renders
 */
const Cell: React.FC<CellProps> = React.memo(({ 
  value, 
  index, 
  isWinning, 
  onClick, 
  disabled 
}) => {
  const handleClick = () => {
    if (!disabled && !value) {
      onClick(index);
    }
  };

  const getCellClasses = () => {
    const classes = ['cell'];
    
    if (value) {
      classes.push('cell--filled');
      classes.push(`cell--${value.toLowerCase()}`);
    } else if (!disabled) {
      classes.push('cell--empty');
    }
    
    if (isWinning) {
      classes.push('cell--winning');
    }
    
    if (disabled) {
      classes.push('cell--disabled');
    }
    
    return classes.join(' ');
  };

  return (
    <button
      className={getCellClasses()}
      onClick={handleClick}
      disabled={disabled || !!value}
      aria-label={`Cell ${index + 1}${value ? `, contains ${value}` : ', empty'}`}
      data-testid={`cell-${index}`}
    >
      <span className="cell__content" aria-hidden="true">
        {value}
      </span>
    </button>
  );
})

// Display name for debugging
Cell.displayName = 'Cell'

export default Cell;