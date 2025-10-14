import Phaser from "phaser";
import { Chess } from "chess.js";
import BoardRenderer from "../utils/BoardRenderer";
import SoundManager from "../audio/SoundManager";
import PieceInputManager from "../logic/PieceInputManager";

export default class GameScene extends Phaser.Scene {
    private chess!: Chess;
    private boardRenderer!: BoardRenderer;
    private soundManager!: SoundManager;
    private pieceInputManager!: PieceInputManager;
    private playerTurn: "w" | "b" = "w";

    constructor() {
        super("GameScene");
    }

    create() {
        this.chess = new Chess();
        this.soundManager = SoundManager.getInstance(this);
        this.soundManager.create();
        this.boardRenderer = new BoardRenderer(this);
        this.pieceInputManager = new PieceInputManager(
            this,
            this.chess,
            this.boardRenderer,
            this.soundManager,
            this.handleMoveComplete.bind(this)
        );
        this.renderBoard();
        this.input.dragDistanceThreshold = 1;
        this.scene.launch("UIScene");
        this.scene.bringToTop("UIScene");
    }

    private renderBoard() {
        this.boardRenderer.clear();
        this.boardRenderer.drawTiles(this.pieceInputManager.onTileClicked.bind(this.pieceInputManager));
        this.boardRenderer.drawPieces(this.chess.board(), this.pieceInputManager.onPieceClicked.bind(this.pieceInputManager));
    }

    private handleMoveComplete() {
        this.renderBoard();
        this.playerTurn = this.playerTurn === "w" ? "b" : "w";

        if (this.chess.isGameOver()) {
            let winner: "w" | "b" | "draw" = "draw";
            if (this.chess.isCheckmate()) {
                winner = this.chess.turn() == "w" ? "b" : "w";
            }

            this.scene.launch("GameOverScene", { winner });
            this.scene.bringToTop("GameOverScene");
        }

        if (this.playerTurn === "b") {
            setTimeout(() => this.pieceInputManager.makeBotMove(), 100);
        }
    }
}
