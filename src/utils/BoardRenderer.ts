import Phaser from "phaser";
import { pieceNames } from "../constants/pieceNames";
import type { Chess } from "chess.js";
import { ChessConfig as config } from "../config/chessConfig";
import { getTileCenterPos } from "./BoardUtils";

export default class BoardRenderer {
    private pieceSprites: (Phaser.GameObjects.Image | null)[][] = [];
    private spriteToCoord = new Map<Phaser.GameObjects.Image, { x: number, y: number }>();
    private colors = [config.board.lightColor, config.board.darkColor];
    private boardContainer!: Phaser.GameObjects.Container;

    constructor(
        private scene: Phaser.Scene,
    ) {
        this.createBoardContainer();
     }

    drawTiles(onTileClick: (x: number, y: number) => void) {
        for (let y = 0; y < 8; y++) {
            for (let x = 0; x < 8; x++) {
                const color = this.colors[(x + y) % 2];
                const tile = this.scene.add
                    .rectangle(
                        getTileCenterPos(x),
                        getTileCenterPos(y),
                        config.board.tileSize,
                        config.board.tileSize,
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
            .image(getTileCenterPos(x), getTileCenterPos(y), key)
            .setDisplaySize(config.board.tileSize * config.pieces.scale, config.board.tileSize * config.pieces.scale)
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

    clear() {
        this.boardContainer.removeAll(true);
    }

    getContainter() {
        return this.boardContainer;
    }

    private createBoardContainer() {
        const boardSize = 8 * config.board.tileSize;
        this.boardContainer = this.scene.add.container(
            this.scene.cameras.main.centerX - boardSize / 2,
            this.scene.cameras.main.centerY - boardSize / 2
        );
    }
}