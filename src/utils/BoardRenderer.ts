import Phaser from "phaser";
import { pieceNames } from "../constants/pieceNames";
import type { Chess } from "chess.js";

export class BoardRenderer {
    private pieceSprites: (Phaser.GameObjects.Image | null)[][] = [];
    private spriteToCoord = new Map<Phaser.GameObjects.Image, { x: number, y: number }>();

    constructor(
        private scene: Phaser.Scene,
        private boardContainer: Phaser.GameObjects.Container,
        private tileSize: number
    ) { }

    drawTiles(colors: number[], onTileClick: (x: number, y: number) => void) {
        const { tileSize } = this;
        for (let y = 0; y < 8; y++) {
            for (let x = 0; x < 8; x++) {
                const color = colors[(x + y) % 2];
                const tile = this.scene.add
                    .rectangle(
                        this.tileCenter(x),
                        this.tileCenter(y),
                        tileSize,
                        tileSize,
                        color
                    )
                    .setOrigin(0.5)
                    .setInteractive();

                tile.on("pointerdown", () => onTileClick(x, y));
                this.boardContainer.add(tile);
            }
        }
    }

    drawPieces(state: ReturnType<Chess["board"]>, onPieceClick: (x: number, y: number, sprite: Phaser.GameObjects.Image) => void) {
        for (let y = 0; y < 8; y++) {
            this.pieceSprites[y] = Array(8).fill(null);
            for (let x = 0; x < 8; x++) {
                const piece = state[y][x];
                if (!piece) continue;

                const key = `${piece.color}-${pieceNames[piece.type]}`;
                const sprite = this.createPieceSprite(x, y, key);
                this.pieceSprites[y][x] = sprite;
                sprite.on("pointerdown", () => onPieceClick(x, y, sprite));
                this.spriteToCoord.set(sprite, { x, y })
            }
        }
    }

    createPieceSprite(x: number, y: number, key: string) {
        const sprite = this.scene.add
            .image(this.tileCenter(x), this.tileCenter(y), key)
            .setDisplaySize(this.tileSize * 0.8, this.tileSize * 0.8)
            .setInteractive({ useHandCursor: true });

        this.scene.input.setDraggable(sprite);
        this.boardContainer.add(sprite);
        return sprite;
    }

    getPieceSpriteAt(x: number, y: number) {
        return this.pieceSprites[y]?.[x] || null;
    }

    getCoordsBySprite(sprite: Phaser.GameObjects.Image) {
        return this.spriteToCoord.get(sprite) || null;
    }

    private tileCenter(coord: number) {
        return coord * this.tileSize + this.tileSize / 2;
    }
}