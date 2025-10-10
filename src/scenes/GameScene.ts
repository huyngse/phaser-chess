import Phaser from "phaser";
import { pieceNames } from "../constants/pieceNames";
import { Chess, type Move } from "chess.js";
import { coordToSquare, squareToCoord } from "../utils/BoardUtils";

export default class GameScene extends Phaser.Scene {
    private readonly tileSize = 64;
    private readonly colors = [0xf0d9b5, 0xb58863];
    private boardContainer!: Phaser.GameObjects.Container;
    private chess!: Chess;
    private selectedPiece: { x: number; y: number; sprite: Phaser.GameObjects.Image } | null = null;
    private highlights: Phaser.GameObjects.Rectangle[] = [];
    private legalMoves: Move[] = [];

    constructor() {
        super("GameScene");
    }

    create() {
        this.chess = new Chess();
        this.createBoardContainer();
        this.renderBoard();
    }

    // ─── Initialization ─────────────────────────────

    private createBoardContainer() {
        const boardSize = 8 * this.tileSize;
        this.boardContainer = this.add.container(
            this.cameras.main.centerX - boardSize / 2,
            this.cameras.main.centerY - boardSize / 2
        );
    }

    // ─── Rendering ─────────────────────────────

    private renderBoard() {
        this.boardContainer.removeAll(true);
        this.drawTiles();
        this.drawPiecesFromState(this.chess.board());
    }

    private drawTiles() {
        const { tileSize, colors } = this;
        for (let y = 0; y < 8; y++) {
            for (let x = 0; x < 8; x++) {
                const color = colors[(x + y) % 2];
                const tile = this.add
                    .rectangle(
                        this.tileCenter(x),
                        this.tileCenter(y),
                        tileSize,
                        tileSize,
                        color
                    )
                    .setOrigin(0.5)
                    .setInteractive();

                tile.on("pointerdown", () => this.onTileClicked(x, y));
                this.boardContainer.add(tile);
            }
        }
    }

    private drawPiecesFromState(state: ReturnType<Chess["board"]>) {
        for (let y = 0; y < 8; y++) {
            for (let x = 0; x < 8; x++) {
                const piece = state[y][x];
                if (!piece) continue;

                const key = `${piece.color}-${pieceNames[piece.type]}`;
                const sprite = this.createPieceSprite(x, y, key);
                sprite.on("pointerdown", () => this.onPieceClicked(x, y, sprite));
            }
        }
    }

    private createPieceSprite(x: number, y: number, key: string) {
        const sprite = this.add
            .image(this.tileCenter(x), this.tileCenter(y), key)
            .setDisplaySize(this.tileSize * 0.8, this.tileSize * 0.8)
            .setInteractive();

        this.boardContainer.add(sprite);
        return sprite;
    }

    private tileCenter(coord: number) {
        return coord * this.tileSize + this.tileSize / 2;
    }

    // ─── Interaction ─────────────────────────────

    private onPieceClicked(x: number, y: number, sprite: Phaser.GameObjects.Image) {
        this.clearHighlights();
        if (this.selectedPiece) {
            const from = coordToSquare(this.selectedPiece.x, this.selectedPiece.y);
            const to = coordToSquare(x, y);
            this.tryMove(from, to);
            return;
        }
        this.selectedPiece = { x, y, sprite };

        this.highlightSquare(x, y, 0x00ff00);
        const square = coordToSquare(x, y);
        const moves = this.chess.moves({ square, verbose: true });
        this.legalMoves = moves;
        this.highlightMoves(moves);
    }

    private onTileClicked(x: number, y: number) {
        this.clearHighlights();
        if (!this.selectedPiece) return;
        const from = coordToSquare(this.selectedPiece.x, this.selectedPiece.y);
        const to = coordToSquare(x, y);
        this.tryMove(from, to)
    }

    private tryMove(from: string, to: string) {
        if (this.legalMoves.find(move => move.to === to)) {
            const move = this.chess.move({
                from,
                to,
                promotion: "q",
            });

            if (move && this.selectedPiece) {
                const { x: toX, y: toY } = squareToCoord(to);
                this.tweens.add({
                    targets: this.selectedPiece.sprite,
                    x: this.tileCenter(toX),
                    y: this.tileCenter(toY),
                    duration: 300,
                    ease: "Power2",
                    onComplete: () => this.renderBoard()
                })
            }
        }
        this.selectedPiece = null;
    }

    // ─── Highlights ─────────────────────────────

    private highlightSquare(x: number, y: number, color: number) {
        const highlight = this.add.rectangle(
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

    private highlightMoves(moves: Move[]) {
        for (const move of moves) {
            const { x, y } = squareToCoord(move.to);
            this.highlightSquare(x, y, 0xff0000);
        }
    }

    private clearHighlights() {
        this.highlights.forEach(h => h.destroy());
        this.highlights = [];
    }
}
