import type { Chess } from "chess.js";
import { pieceValues } from "../constants/pieceValues";

function evaluateBoard(game: Chess) {
    let score = 0;
    const board = game.board();
    for (let row of board) {
        for (let piece of row) {
            if (piece) {
                score += piece.color === "w" ? pieceValues[piece.type] : - pieceValues[piece.type];
            }
        }
    }

    const mobilityBonus = (game.moves().length) * 0.1;
    score += mobilityBonus;

    return score;
}

export function getBotMove(game: Chess) {
    const moves = game.moves({ verbose: true });
    let bestScore = -Infinity;
    let moveChoice: { from: string, to: string } | null = null;
    for (let move of moves) {
        game.move(move);
        const score = evaluateBoard(game);
        const botScore = move.color == "w" ? score : -score;
        game.undo();

        if (botScore > bestScore) {
            bestScore = botScore;
            moveChoice = {
                from: move.from,
                to: move.to
            };
        }
    }

    return moveChoice;
}