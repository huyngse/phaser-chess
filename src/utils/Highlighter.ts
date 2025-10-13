import type { Move } from "chess.js";
import Phaser from "phaser";
import { squareToCoord } from "./BoardUtils";
import { ChessConfig as config } from "../config/chessConfig";

export default class Highlighter {
    private highlights: Phaser.GameObjects.Rectangle[] = [];
    constructor(
        private scene: Phaser.Scene,
        private boardContainer: Phaser.GameObjects.Container,
        private tileSize: number
    ) { }

    highlightSquare(x: number, y: number, color: number) {
        const highlight = this.scene.add.rectangle(
            this.tileCenter(x),
            this.tileCenter(y),
            this.tileSize,
            this.tileSize,
            color,
            0.4
        );

        this.boardContainer.add(highlight);
        this.highlights.push(highlight);
    }

    highlightMoves(moves: Move[]) {
        for (const move of moves) {
            const { x, y } = squareToCoord(move.to);
            this.highlightSquare(x, y, config.ui.moveIndicatorColor);
        }
    }

    clear() {
        this.highlights.forEach(h => h.destroy());
        this.highlights = [];
    }

    private tileCenter(coord: number) {
        return coord * this.tileSize + this.tileSize / 2;
    }
}