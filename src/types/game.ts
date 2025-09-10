// Game state types and interfaces for tic-tac-toe game

export type Player = 'X' | 'O';
export type CellValue = Player | null;
export type GameStatus = 'playing' | 'won' | 'draw';

export interface GameState {
  board: CellValue[];  // 9-element array representing 3x3 grid
  currentPlayer: Player;  // X = human, O = AI
  gameStatus: GameStatus;
  winner: Player | null;
  winningLine: number[] | null;  // indices of winning cells for highlighting
}

export interface ScoreState {
  playerWins: number;
  aiWins: number;
  draws: number;
}

// Component prop interfaces
export interface GameBoardProps {
  gameState: GameState;
  scoreState: ScoreState;
  onCellClick: (index: number) => void;
  onNewGame: () => void;
  onResetScores: () => void;
}

export interface BoardProps {
  board: CellValue[];
  winningLine: number[] | null;
  onCellClick: (index: number) => void;
  disabled: boolean;  // true during AI turn or game over
}

export interface CellProps {
  value: CellValue;
  index: number;
  isWinning: boolean;
  onClick: (index: number) => void;
  disabled: boolean;
}

export interface GameStatusProps {
  gameStatus: GameStatus;
  currentPlayer: Player;
  winner: Player | null;
  isAIThinking: boolean;
}

export interface GameControlsProps {
  onNewGame: () => void;
  onResetScores: () => void;
}

export interface GameHeaderProps {
  scoreState: ScoreState;
}