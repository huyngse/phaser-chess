import type { Square } from "chess.js";

/**
 * Converts board coordinates (x, y) into a chess square string.
 *
 * @param {number} x - The file index (0–7), where 0 = 'a' and 7 = 'h'.
 * @param {number} y - The rank index (0–7), where 0 = rank 8 and 7 = rank 1.
 * @returns {Square} The corresponding chess square (e.g., 'e4').
 *
 * @example
 * coordToSquare(4, 4); // returns 'e4'
 */
export function coordToSquare(x: number, y: number): Square {
    const files = "abcdefgh";
    const ranks = "87654321";
    return files[x] + ranks[y] as Square;
}

/**
 * Converts a chess square string (like 'e4') into board coordinates.
 *
 * @param {string} square - The chess square (e.g., 'a1', 'h8').
 * @returns {{ x: number, y: number }} An object with file (x) and rank (y) indices.
 *
 * @example
 * squareToCoord('e4'); // returns { x: 4, y: 4 }
 */
export function squareToCoord(square: string) {
    const files = "abcdefgh";
    const ranks = "87654321";
    const x = files.indexOf(square[0]);
    const y = ranks.indexOf(square[1]);
    return { x, y };
}
