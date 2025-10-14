import type { Chess, Move, Square } from "chess.js";
import Phaser from "phaser";
import BoardRenderer from "../utils/BoardRenderer";
import Highlighter from "../utils/Highlighter";
import SoundManager from "../audio/SoundManager";
import { coordToSquare, getTileCenterPos, squareToCoord } from "../utils/BoardUtils";
import { ChessConfig as config } from "../config/chessConfig";
import { soundConfig } from "../audio/soundConfig";

type Image = Phaser.GameObjects.Image;

export default class PieceInputManager {
    private selectedPiece: { x: number, y: number, sprite: Image } | null = null;
    private legalMoves: Move[] = [];
    private isDragging = false;
    private highlighter: Highlighter;
    private botWorker: Worker;

    constructor(
        private scene: Phaser.Scene,
        private chess: Chess,
        private boardRenderer: BoardRenderer,
        private soundManager: SoundManager,
        private onMoveComplete: () => void
    ) {
        this.highlighter = new Highlighter(this.scene, this.boardRenderer.getContainter(), config.board.tileSize);
        this.setUpDrag();
        this.botWorker = new Worker(new URL("./BotWorker.ts", import.meta.url), { type: "module" });
        this.botWorker.onmessage = (e: MessageEvent) => {
            const botMove = e.data;
            this.handleBotMove(botMove);
        }
    }

    public onPieceClicked(x: number, y: number, sprite: Image) {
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
            if (moveSuccessful) return;
        }

        this.selectedPiece = { x, y, sprite };
        this.highlighter.highlightSquare(x, y, config.ui.highlightColor);
        const moves = this.chess.moves({ square: coordToSquare(x, y), verbose: true });
        this.legalMoves = moves;
        this.highlighter.highlightMoves(moves);
    }

    public onTileClicked(x: number, y: number) {
        this.highlighter.clear();
        if (!this.selectedPiece) return;

        const from = coordToSquare(this.selectedPiece.x, this.selectedPiece.y);
        const to = coordToSquare(x, y);
        this.tryMove(from, to);
    }

    private setUpDrag() {
        this.scene.input.on("dragstart", (_pointer: Phaser.Input.Pointer, sprite: Image) => {
            this.startDrag(sprite);
        });

        this.scene.input.on("drag", (_pointer: Phaser.Input.Pointer, sprite: Image, dragX: number, dragY: number) => {
            sprite.x = dragX;
            sprite.y = dragY;
        });

        this.scene.input.on("dragend", (_pointer: Phaser.Input.Pointer, sprite: Image) => {
            this.endDrag(sprite);
        })
    }

    private startDrag(sprite: Image) {
        this.highlighter.clear();
        this.isDragging = true;

        const piecePos = this.boardRenderer.getCoordsBySprite(sprite);
        if (!piecePos) return;

        this.boardRenderer.getContainter().bringToTop(sprite);

        const { x, y } = piecePos;
        this.selectedPiece = { x, y, sprite };

        this.legalMoves = this.chess.moves({ square: coordToSquare(x, y), verbose: true });
        this.highlighter.highlightMoves(this.legalMoves);
        this.highlighter.highlightSquare(x, y, config.ui.highlightColor);
    }

    private endDrag(sprite: Image) {
        this.isDragging = false;
        if (!this.selectedPiece) return;

        sprite.setDepth(0);

        const toX = Math.floor(sprite.x / config.board.tileSize);
        const toY = Math.floor(sprite.y / config.board.tileSize);
        const to = coordToSquare(toX, toY);
        const from = coordToSquare(this.selectedPiece.x, this.selectedPiece.y);

        const moveSuccessful = this.tryMove(from, to);
        if (!moveSuccessful && this.selectedPiece) {
            const { x, y, sprite } = this.selectedPiece;
            this.scene.tweens.add({
                targets: sprite,
                x: getTileCenterPos(x),
                y: getTileCenterPos(y),
                duration: 200,
                ease: "Power2"
            })
        }
    }

    private tryMove(from: Square, to: Square) {
        const legalMoves = this.chess.moves({ verbose: true, square: from });
        const legal = legalMoves.find(move => move.to === to);
        if (!legal) return false;

        const move = this.chess.move({ from, to, promotion: "q" });
        if (!move || !this.selectedPiece) {
            this.selectedPiece == null;
            return false;
        }

        this.handleMoveEffects(move);
        this.animatePieceMove(to, () => {
            this.selectedPiece = null;
            this.onMoveComplete();
        })

        return true;
    }

    private handleMoveEffects(move: Move) {
        if (move.captured) {
            this.scene.events.emit("piece-captured", move.captured, move.color);
            this.soundManager.play(soundConfig.soundKeys.capture);
        } else {
            this.soundManager.play(soundConfig.soundKeys.move);
        }
    }

    private animatePieceMove(to: Square, onComplete: () => void) {
        const { x, y } = squareToCoord(to);
        this.scene.tweens.add({
            targets: this.selectedPiece!.sprite,
            x: getTileCenterPos(x),
            y: getTileCenterPos(y),
            duration: 300,
            ease: "Power2",
            onComplete
        })
    }

    public makeBotMove(depth = 2) {
        this.botWorker.postMessage({ fen: this.chess.fen(), depth })
    }

    private handleBotMove(move: { from: Square, to: Square } | null) {
        if (!move) return;

        const fromCoord = squareToCoord(move.from);
        const sprite = this.boardRenderer.getPieceSpriteAt(fromCoord.x, fromCoord.y);
        if (sprite) {
            this.selectedPiece = { x: fromCoord.x, y: fromCoord.y, sprite };
        }
        this.tryMove(move.from, move.to);
    }
}