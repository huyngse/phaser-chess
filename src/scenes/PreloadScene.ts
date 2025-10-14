import Phaser from "phaser";
import { ChessConfig as config } from "../config/chessConfig";
import { soundConfig } from "../audio/soundConfig";

export default class PreloadScene extends Phaser.Scene {
    constructor() {
        super("PreloadScene");
    }

    preload() {
        const black = config.pieces.spriteKeys.black;
        const white = config.pieces.spriteKeys.white;
        this.load.image(black.bishop, "/assets/images/chess/black/bishop.png");
        this.load.image(black.king, "/assets/images/chess/black/king.png");
        this.load.image(black.knight, "/assets/images/chess/black/knight.png");
        this.load.image(black.pawn, "/assets/images/chess/black/pawn.png");
        this.load.image(black.queen, "/assets/images/chess/black/queen.png");
        this.load.image(black.rook, "/assets/images/chess/black/rook.png");
        this.load.image(white.bishop, "/assets/images/chess/white/bishop.png");
        this.load.image(white.king, "/assets/images/chess/white/king.png");
        this.load.image(white.knight, "/assets/images/chess/white/knight.png");
        this.load.image(white.pawn, "/assets/images/chess/white/pawn.png");
        this.load.image(white.queen, "/assets/images/chess/white/queen.png");
        this.load.image(white.rook, "/assets/images/chess/white/rook.png");

        const soundKeys = soundConfig.soundKeys;
        this.load.audio(soundKeys.move, "/assets/audio/chess-move.wav");
        this.load.audio(soundKeys.capture, "/assets/audio/chess-capture.wav");
        this.load.audio(soundKeys.gameOver, "/assets/audio/game-over.wav");
    }

    create() {
        this.scene.start("GameScene");
    }
}