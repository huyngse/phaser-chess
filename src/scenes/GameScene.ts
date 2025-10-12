import Phaser from "phaser";
import { Chess, type Move, type Square } from "chess.js";
import { coordToSquare, squareToCoord } from "../utils/BoardUtils";
import { BoardRenderer } from "../utils/BoardRenderer";
import { Highlighter } from "../utils/Highlighter";
import { SoundManager } from "../audio/SoundManager";
import { getBotMove } from "../logic/BotAI";

type Image = Phaser.GameObjects.Image;

export default class GameScene extends Phaser.Scene {
    private readonly tileSize = 64;
    private readonly colors = [0xf0d9b5, 0xb58863];
    private boardContainer!: Phaser.GameObjects.Container;
    private chess!: Chess;
    private selectedPiece: { x: number; y: number; sprite: Image } | null = null;
    private legalMoves: Move[] = [];
    private boardRenderer!: BoardRenderer;
    private highlighter!: Highlighter;
    private isDragging = false;
    private soundManager!: SoundManager;
    private playerTurn: "w" | "b" = "w";

    constructor() {
        super("GameScene");
    }

    create() {
        this.chess = new Chess();
        this.soundManager = SoundManager.getInstance(this);
        this.soundManager.create();
        this.createBoardContainer();
        this.boardRenderer = new BoardRenderer(this, this.boardContainer, this.tileSize);
        this.highlighter = new Highlighter(this, this.boardContainer, this.tileSize);
        this.renderBoard();
        this.setUpDrag();
        this.input.dragDistanceThreshold = 1;
        this.scene.launch("UIScene");
        this.scene.bringToTop("UIScene");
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
    private setUpDrag() {
        this.input.on("dragstart", (_pointer: Phaser.Input.Pointer, gameObject: Image) => {
            console.log("dragstart")
            this.highlighter.clear();
            this.isDragging = true;

            const piecePos = this.boardRenderer.getCoordsBySprite(gameObject);
            if (!piecePos) return;

            const { x, y } = piecePos;

            this.boardContainer.bringToTop(gameObject);

            this.selectedPiece = { x, y, sprite: gameObject }
            this.legalMoves = this.chess.moves({ square: coordToSquare(x, y), verbose: true });
            this.highlighter.highlightMoves(this.legalMoves);
            this.highlighter.highlightSquare(x, y, 0x00ff00);
        });

        this.input.on("drag", (_pointer: Phaser.Input.Pointer, gameObject: Image, dragX: number, dragY: number) => {
            gameObject.x = dragX;
            gameObject.y = dragY;
        });

        this.input.on("dragend", (_pointer: Phaser.Input.Pointer, gameObject: Image) => {
            this.isDragging = false;
            if (!this.selectedPiece) return;
            gameObject.setDepth(0);

            const toX = Math.floor(gameObject.x / this.tileSize);
            const toY = Math.floor(gameObject.y / this.tileSize);
            const from = coordToSquare(this.selectedPiece.x, this.selectedPiece.y);
            const to = coordToSquare(toX, toY);

            const moveSuccessful = this.tryMove(from, to);

            if (!moveSuccessful && this.selectedPiece) {
                const { x, y, sprite } = this.selectedPiece;
                this.tweens.add({
                    targets: sprite,
                    x: this.tileCenter(x),
                    y: this.tileCenter(y),
                    duration: 200,
                    ease: "Power2"
                })
            }
        })
    }

    private onPieceClicked(x: number, y: number, sprite: Image) {
        if (this.isDragging) return;
        this.highlighter.clear();
        if (this.selectedPiece) {
            const from = coordToSquare(this.selectedPiece.x, this.selectedPiece.y);
            const to = coordToSquare(x, y);

            if (from === to) {
                this.selectedPiece = null;
                return;
            }

            const moveSuccessful = this.tryMove(from, to);
            if (moveSuccessful) {
                return;
            }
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

    private tryMove(from: string, to: string): boolean {
        const legalMoves = this.chess.moves({ verbose: true, square: from as Square });
        const legal = legalMoves.find(move => move.to === to);
        if (!legal) return false;

        const move = this.chess.move({
            from,
            to,
            promotion: "q",
        });

        if (move && this.selectedPiece) {
            if (move.captured) {
                this.events.emit("piece-captured", move.captured, move.color);
                this.soundManager.play("chess-capture");
            } else {
                this.soundManager.play("chess-move");
            }

            const { x: toX, y: toY } = squareToCoord(to);
            this.tweens.add({
                targets: this.selectedPiece.sprite,
                x: this.tileCenter(toX),
                y: this.tileCenter(toY),
                duration: 300,
                ease: "Power2",
                onComplete: () => {
                    this.renderBoard();
                    this.selectedPiece = null;

                    this.playerTurn = this.playerTurn === "w" ? "b" : "w";

                    if (this.playerTurn === "b") {
                        setTimeout(() => {
                            const botMove = getBotMove(this.chess);
                            if (botMove) {
                                const from = squareToCoord(botMove.from);
                                const sprite = this.boardRenderer.getPieceSpriteAt(from.x, from.y);
                                if (sprite) {
                                    this.selectedPiece = {
                                        x: from.x,
                                        y: from.y,
                                        sprite
                                    };
                                }
                                this.tryMove(botMove.from, botMove.to);
                            }
                        }, 400);
                    }
                }
            });

            return true;
        }

        this.selectedPiece = null;
        return false;
    }

    private tileCenter(coord: number) {
        return coord * this.tileSize + this.tileSize / 2;
    }
}
