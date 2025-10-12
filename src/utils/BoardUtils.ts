import type { Square } from "chess.js";
import { ChessConfig as config } from "../config/chessConfig";
/**
 * Converts board coordinates (x, y) into a chess square string.
 *
 * @param x - The file index (0–7), where 0 = 'a' and 7 = 'h'.
 * @param y - The rank index (0–7), where 0 = rank 8 and 7 = rank 1.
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
 * @param square - The chess square (e.g., 'a1', 'h8').
 * @returns An object with file (x) and rank (y) indices.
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

/**
 * Calculates the center position (in pixels) of a tile on the chess board.
 *
 * @param coord - The file (x) or rank (y) index of the tile (0–7).
 * @returns The pixel position of the tile's center along that axis.
 *
 * @example
 * getTileCenterPos(0); // returns the center of the first file/rank
 * getTileCenterPos(4); // returns the center of the 5th file/rank
 */
export function getTileCenterPos(coord: number) {
    return coord * config.board.tileSize + config.board.tileSize / 2;
}