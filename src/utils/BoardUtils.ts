import type { Square } from "chess.js";

export function coordToSquare(x: number, y: number): Square {
    const files = "abcdefgh";
    const ranks = "87654321";
    return files[x] + ranks[y] as Square;
}

export function squareToCoord(square: string) {
    const files = "abcdefgh";
    const ranks = "87654321";
    const x = files.indexOf(square[0]);
    const y = ranks.indexOf(square[1]);
    return { x, y };
}