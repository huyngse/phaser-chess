import Phaser from "phaser";
import { Chess, type Move } from "chess.js";
import { coordToSquare, squareToCoord } from "../utils/BoardUtils";
import { BoardRenderer } from "../utils/BoardRenderer";
import { Highlighter } from "../utils/Highlighter";

export default class GameScene extends Phaser.Scene {
    private readonly tileSize = 64;
    private readonly colors = [0xf0d9b5, 0xb58863];
    private boardContainer!: Phaser.GameObjects.Container;
    private chess!: Chess;
    private selectedPiece: { x: number; y: number; sprite: Phaser.GameObjects.Image } | null = null;
    private legalMoves: Move[] = [];
    private boardRenderer!: BoardRenderer;
    private highlighter!: Highlighter;

    constructor() {
        super("GameScene");
    }

    create() {
        this.chess = new Chess();
        this.createBoardContainer();
        this.boardRenderer = new BoardRenderer(this, this.boardContainer, this.tileSize);
        this.highlighter = new Highlighter(this, this.boardContainer, this.tileSize);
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
        this.boardRenderer.drawTiles(this.colors, (x, y) => this.onTileClicked(x, y));
        this.boardRenderer.drawPieces(this.chess.board(), (x, y, sprite) => this.onPieceClicked(x, y, sprite));
    }

    // ─── Interaction ─────────────────────────────

    private onPieceClicked(x: number, y: number, sprite: Phaser.GameObjects.Image) {
        this.highlighter.clear();
        if (this.selectedPiece) {
            const from = coordToSquare(this.selectedPiece.x, this.selectedPiece.y);
            const to = coordToSquare(x, y);
            this.tryMove(from, to);
            return;
        }
        this.selectedPiece = { x, y, sprite };

        this.highlighter.highlightSquare(x, y, 0x00ff00);
        const square = coordToSquare(x, y);
        const moves = this.chess.moves({ square, verbose: true });
        this.legalMoves = moves;
        this.highlighter.highlightMoves(moves);
    }

    private onTileClicked(x: number, y: number) {
        this.highlighter.clear();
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

    private tileCenter(coord: number) {
        return coord * this.tileSize + this.tileSize / 2;
    }
}
