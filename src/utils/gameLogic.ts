import { CellValue, Player } from '../types/game';
import { WINNING_COMBINATIONS, CENTER_POSITION, CORNER_POSITIONS, EDGE_POSITIONS } from '../constants/game';

/**
 * Check if there's a winner on the board and return winner info
 * @param board - Current board state
 * @returns Object containing winner and winning line indices
 */
export function checkWinner(board: CellValue[]): {
    winner: Player | null;
    winningLine: number[] | null;
} {
    for (const combination of WINNING_COMBINATIONS) {
        const [a, b, c] = combination;

        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return {
                winner: board[a] as Player,
                winningLine: combination
            };
        }
    }

    return {
        winner: null,
        winningLine: null
    };
}

/**
 * Check if the board is completely filled
 * @param board - Current board state
 * @returns True if all cells are filled, false otherwise
 */
export function isBoardFull(board: CellValue[]): boolean {
    return board.every(cell => cell !== null);
}

/**
 * Get all available (empty) positions on the board
 * @param board - Current board state
 * @returns Array of indices representing empty cells
 */
export function getAvailableMoves(board: CellValue[]): number[] {
    return board
        .map((cell, index) => cell === null ? index : -1)
        .filter(index => index !== -1);
}

/**
 * Check if a move is valid (cell is empty)
 * @param board - Current board state
 * @param index - Cell index to check
 * @returns True if move is valid, false otherwise
 */
export function isValidMove(board: CellValue[], index: number): boolean {
    return index >= 0 && index < board.length && board[index] === null;
}

/**
 * Make a move on the board (returns new board, doesn't mutate original)
 * @param board - Current board state
 * @param index - Cell index to place move
 * @param player - Player making the move
 * @returns New board state with the move applied
 */
export function makeMove(board: CellValue[], index: number, player: Player): CellValue[] {
    if (!isValidMove(board, index)) {
        throw new Error(`Invalid move: cell ${index} is not available`);
    }

    const newBoard = [...board];
    newBoard[index] = player;
    return newBoard;
}

/**
 * Find a winning move for the specified player
 * @param board - Current board state
 * @param player - Player to find winning move for
 * @returns Index of winning move, or -1 if no winning move exists
 */
export function findWinningMove(board: CellValue[], player: Player): number {
    const availableMoves = getAvailableMoves(board);

    for (const move of availableMoves) {
        // Simulate the move
        const testBoard = makeMove(board, move, player);
        const { winner } = checkWinner(testBoard);

        if (winner === player) {
            return move;
        }
    }

    return -1;
}

/**
 * Get the best strategic move based on position priority
 * @param board - Current board state
 * @returns Index of best strategic move
 */
export function getBestStrategicMove(board: CellValue[]): number {
    const availableMoves = getAvailableMoves(board);

    if (availableMoves.length === 0) {
        throw new Error('No available moves on the board');
    }

    // Priority 1: Center position
    if (availableMoves.includes(CENTER_POSITION)) {
        return CENTER_POSITION;
    }

    // Priority 2: Corner positions
    const availableCorners = availableMoves.filter(move =>
        CORNER_POSITIONS.includes(move)
    );
    if (availableCorners.length > 0) {
        // Randomly select from available corners for variety
        return availableCorners[Math.floor(Math.random() * availableCorners.length)];
    }

    // Priority 3: Edge positions
    const availableEdges = availableMoves.filter(move =>
        EDGE_POSITIONS.includes(move)
    );
    if (availableEdges.length > 0) {
        // Randomly select from available edges for variety
        return availableEdges[Math.floor(Math.random() * availableEdges.length)];
    }

    // Fallback: return any available move (shouldn't reach here with proper logic)
    return availableMoves[0];
}

/**
 * Calculate the best AI move using heuristic-based algorithm
 * @param board - Current board state
 * @returns Index of the best move for AI (O player)
 */
export function calculateAIMove(board: CellValue[]): number {
    try {
        const availableMoves = getAvailableMoves(board);

        if (availableMoves.length === 0) {
            throw new Error('No available moves for AI');
        }

        // Priority 1: Take winning move if available
        const winMove = findWinningMove(board, 'O');
        if (winMove !== -1) {
            return winMove;
        }

        // Priority 2: Block opponent's winning move
        const blockMove = findWinningMove(board, 'X');
        if (blockMove !== -1) {
            return blockMove;
        }

        // Priority 3: Make strategic move (center > corners > edges)
        return getBestStrategicMove(board);

    } catch (error) {
        // Error handling: fallback to random available move
        console.warn('AI calculation error, falling back to random move:', error);
        const availableMoves = getAvailableMoves(board);

        if (availableMoves.length === 0) {
            throw new Error('No moves available and cannot calculate AI move');
        }

        return availableMoves[Math.floor(Math.random() * availableMoves.length)];
    }
}