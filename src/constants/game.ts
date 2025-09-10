// Game constants for tic-tac-toe

// Board indices layout:
// 0 | 1 | 2
// 3 | 4 | 5  
// 6 | 7 | 8

export const BOARD_SIZE = 9;

export const WINNING_COMBINATIONS: number[][] = [
  // Rows
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  // Columns
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  // Diagonals
  [0, 4, 8],
  [2, 4, 6]
];

// Strategic positions for AI (in order of preference)
export const CENTER_POSITION = 4;
export const CORNER_POSITIONS = [0, 2, 6, 8];
export const EDGE_POSITIONS = [1, 3, 5, 7];

// Initial game state
export const INITIAL_BOARD = Array(BOARD_SIZE).fill(null);
export const INITIAL_GAME_STATE = {
  board: INITIAL_BOARD,
  currentPlayer: 'X' as const,
  gameStatus: 'playing' as const,
  winner: null,
  winningLine: null
};

export const INITIAL_SCORE_STATE = {
  playerWins: 0,
  aiWins: 0,
  draws: 0
};