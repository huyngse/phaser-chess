import type { Chess, Move, Square } from "chess.js";
import { pieceValues } from "../constants/pieceValues";
import { type PieceSquareTables } from "../constants/pieceSquareTable";
import { squareToCoord } from "../utils/BoardUtils";

export interface BotConfig {
    pieceSquareTable: PieceSquareTables;
    followTables: number;
    followEvaluation: number;
}

export class BotController {
    private evalCount = 0;
    private transpositionTable = new Map<string, number>();
    private recentPositions: string[] = [];

    constructor(
        private game: Chess,
        private config: BotConfig
    ) { }

    private evaluateBoard(): number {
        this.evalCount++;

        const turn = this.game.turn();
        if (this.game.isCheckmate()) {
            return turn === "w" ? -10000 : 10000;
        }

        let score = 0;
        const board = this.game.board();
        for (const row of board) {
            for (const piece of row) {
                if (piece) {
                    const { x, y } = squareToCoord(piece.square)
                    score += piece.color === "w"
                        ? pieceValues[piece.type] * this.config.followEvaluation + this.config.pieceSquareTable[piece.type][y][x] * this.config.followTables
                        : -pieceValues[piece.type] * this.config.followEvaluation - this.config.pieceSquareTable[piece.type][7 - y][7 - x] * this.config.followTables;
                }
            }
        }

        const mobilityBonus = this.game.moves().length * 0.01;
        score += turn == "w" ? mobilityBonus : -mobilityBonus;

        return score;
    }

    private minimax(depth: number, isMaximizing: boolean, alpha: number, beta: number): number {
        const fen = this.game.fen();
        if (this.transpositionTable.has(fen)) {
            return this.transpositionTable.get(fen)!;
        }
        if (depth === 0 || this.game.isGameOver()) {
            const evalScore = this.evaluateBoard();
            this.transpositionTable.set(fen, evalScore);
            return evalScore;
        }

        const moves = this.game.moves({ verbose: true });
        moves.sort((a, b) => this.scoreMove(b) - this.scoreMove(a));

        let value: number;
        if (isMaximizing) {
            value = -Infinity;
            for (const move of moves) {
                this.game.move(move);
                const evalScore = this.minimax(depth - 1, false, alpha, beta);
                this.game.undo();
                value = Math.max(value, evalScore);
                alpha = Math.max(alpha, evalScore);
                if (beta <= alpha) {
                    break;
                }
            }
        } else {
            value = Infinity;
            for (const move of moves) {
                this.game.move(move);
                const evalScore = this.minimax(depth - 1, true, alpha, beta);
                this.game.undo();
                value = Math.min(value, evalScore);
                beta = Math.min(beta, evalScore);
                if (beta <= alpha) {
                    break;
                }
            }
        }

        this.transpositionTable.set(fen, value);
        return value;
    }

    public getBestMove(depth: number = 2): { from: Square; to: Square } | null {
        const moves = this.game.moves({ verbose: true });
        let bestScore = -Infinity;
        const isWhite = this.game.turn() === "w";
        let moveChoice: { from: Square; to: Square } | null = null;

        const currentFen = this.game.fen();

        for (const move of moves) {
            this.game.move(move);
            
            const newFen = this.game.fen();

            if (this.game.isCheckmate()) {
                this.recordPosition(currentFen);
                this.game.undo();
                return { from: move.from, to: move.to };
            }
            let score = this.minimax(depth - 1, !isWhite, -Infinity, Infinity);

            if (this.recentPositions.includes(newFen)) {
                score -= 5;
            }

            const randomFactor = 0.1;
            const botScore = isWhite ? score : -score;
            const botScoreWithRandom = botScore + (Math.random() - 0.5) * randomFactor;
            this.recordPosition(currentFen);
            this.game.undo();
            if (botScoreWithRandom > bestScore) {
                bestScore = botScoreWithRandom;
                moveChoice = {
                    from: move.from,
                    to: move.to,
                };
            }
        }
        return moveChoice;
    }

    private recordPosition(fen: string) {
        this.recentPositions.push(fen);
        if (this.recentPositions.length > 4) { 
            this.recentPositions.shift();
        }
    }

    private scoreMove(move: Move) {
        let score = 0;
        if (move.captured) {
            score += 10 * pieceValues[move.captured] - pieceValues[move.piece];
        }

        if (move.promotion) {
            score += 8;
        }

        this.game.move(move);
        if (this.game.inCheck()) {
            score += 10;
        }
        this.game.undo();

        return score;
    }
}
