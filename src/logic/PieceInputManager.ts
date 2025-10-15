import type { Chess, Move, Square } from "chess.js";
import Phaser from "phaser";
import BoardRenderer from "../utils/BoardRenderer";
import SoundManager from "../audio/SoundManager";
import { squareToCoord } from "../utils/BoardUtils";
import { soundConfig } from "../audio/soundConfig";
import { type BotConfig, BotController } from "./BotController";

type Image = Phaser.GameObjects.Image;

export default class PieceInputManager {
    private selectedPiece: { x: number, y: number, sprite: Image } | null = null;
    private isBotMatch = false;
    private botMoveDelay = 100;
    private botWhite?: BotController;
    private botBlack?: BotController;

    constructor(
        private scene: Phaser.Scene,
        private chess: Chess,
        private boardRenderer: BoardRenderer,
        private soundManager: SoundManager,
        private onMoveComplete: () => void
    ) {
    }

    public startBotMatch(botWhiteConfig: BotConfig, botBlackConfig: BotConfig) {
        this.isBotMatch = true;
        this.botWhite = new BotController(this.chess, botWhiteConfig);
        this.botBlack = new BotController(this.chess, botBlackConfig);

        this.playNextBotMove();
    }

    private playNextBotMove() {
        if (!this.isBotMatch || this.chess.isGameOver()) {
            this.endMatch();
            return;
        }

        const turn = this.chess.turn();
        const currentBot = turn === "w" ? this.botWhite : this.botBlack;
        if (!currentBot) return;

        const move = currentBot.getBestMove(2);
        if (!move) {
            this.endMatch();
            return;
        }

        this.handleBotMove(move);

        this.scene.time.delayedCall(this.botMoveDelay + 100, () => {
            if (!this.chess.isGameOver()) {
                this.playNextBotMove();
            } else {
                this.endMatch();
            }
        });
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
        this.onMoveComplete();

        return true;
    }

    private endMatch() {
        this.isBotMatch = false;

        if (this.chess.isCheckmate()) {
            const winner = this.chess.turn() === "w" ? "Black" : "White";
            console.log(`🏆 ${winner} wins by checkmate!`);
        } else if (this.chess.isDraw()) {
            console.log("🤝 Draw!");
        } else {
            console.log("Game ended!");
        }

        this.onMoveComplete();
    }

    private handleMoveEffects(move: Move) {
        if (move.captured) {
            this.scene.events.emit("piece-captured", move.captured, move.color);
            this.soundManager.play(soundConfig.soundKeys.capture);
        } else {
            this.soundManager.play(soundConfig.soundKeys.move);
        }
    }

    // private animatePieceMove(to: Square, onComplete: () => void) {
    //     const { x, y } = squareToCoord(to);
    //     this.scene.tweens.add({
    //         targets: this.selectedPiece!.sprite,
    //         x: getTileCenterPos(x),
    //         y: getTileCenterPos(y),
    //         duration: 100,
    //         ease: "Power2",
    //         onComplete
    //     })
    // }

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