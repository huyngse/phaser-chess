import Phaser from "phaser";

export default class PreloadScene extends Phaser.Scene {
    constructor() {
        super("PreloadScene");
    }

    preload() {
        this.load.image("b-bishop", "/assets/images/chess/black/bishop.png");
        this.load.image("b-king", "/assets/images/chess/black/king.png");
        this.load.image("b-knight", "/assets/images/chess/black/knight.png");
        this.load.image("b-pawn", "/assets/images/chess/black/pawn.png");
        this.load.image("b-queen", "/assets/images/chess/black/queen.png");
        this.load.image("b-rook", "/assets/images/chess/black/rook.png");
        this.load.image("w-bishop", "/assets/images/chess/white/bishop.png");
        this.load.image("w-king", "/assets/images/chess/white/king.png");
        this.load.image("w-knight", "/assets/images/chess/white/knight.png");
        this.load.image("w-pawn", "/assets/images/chess/white/pawn.png");
        this.load.image("w-queen", "/assets/images/chess/white/queen.png");
        this.load.image("w-rook", "/assets/images/chess/white/rook.png");
        this.load.audio("chess-move", "/assets/audio/chess-move.wav");
        this.load.audio("chess-capture", "/assets/audio/chess-capture.wav");
    }

    create() {
        this.scene.start("GameScene")
    }
}