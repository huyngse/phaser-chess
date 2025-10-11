import Phaser from "phaser";
import { pieceNames } from "../constants/pieceNames";

const CAPTURED_PIECE_SIZE = 28;
const CAPTURED_PIECE_SPACING = 30;
const CAPTURED_PIECE_OFFSET_X = 275;
const CAPTURED_PIECE_OFFSET_Y = 240;
const MATERIAL_POINT_OFFSET_X = 290;
const MATERIAL_POINT_OFFSET_Y = 240;

const pieceValues: Record<string, number> = {
    p: 1,
    n: 3,
    b: 3,
    r: 5,
    q: 9,
    k: 0,
}

export default class UIScene extends Phaser.Scene {
    private capturedWhiteContainer!: Phaser.GameObjects.Container;
    private capturedBlackContainer!: Phaser.GameObjects.Container;

    private whiteMaterialText!: Phaser.GameObjects.Text;
    private blackMaterialText!: Phaser.GameObjects.Text;

    private whiteMaterialPoint = 0;
    private blackMaterialPoint = 0;

    constructor() {
        super("UIScene");
    }

    create() {
        const gameScene = this.scene.get("GameScene");

        gameScene.events.on("piece-captured", (pieceType: string, color: string) => {
            this.addCapturePiece(pieceType, color)
            this.updateMaterialPoint(pieceType, color)
        });

        this.createUI();
    }

    addCapturePiece(pieceType: string, color: string) {
        const container = color === "w" ? this.capturedWhiteContainer : this.capturedBlackContainer;
        const spriteKey = `${color === "w" ? "b" : "w"}-${pieceNames[pieceType]}`;

        const pieceImage = this.add.image(0, 0, spriteKey).setDisplaySize(CAPTURED_PIECE_SIZE, CAPTURED_PIECE_SIZE);
        const offsetY = container.length * CAPTURED_PIECE_SPACING;
        pieceImage.setPosition(0, color === "w" ? -offsetY : offsetY);
        container.add(pieceImage);
    }

    updateMaterialPoint(pieceType: string, color: string) {
        const value = pieceValues[pieceType] || 0;
        if (color === "w") {
            this.whiteMaterialPoint += value;
            this.whiteMaterialText.setText(this.whiteMaterialPoint === 0 ? "" : `${this.whiteMaterialPoint}+`);
        } else {
            this.blackMaterialPoint += value;
            this.blackMaterialText.setText(this.blackMaterialPoint === 0 ? "" : `${this.blackMaterialPoint}+`);
        }
    }

    private createUI() {
        const { centerX, centerY } = this.cameras.main;
        this.capturedBlackContainer = this.add.container(centerX + CAPTURED_PIECE_OFFSET_X, centerY - CAPTURED_PIECE_OFFSET_Y);
        this.capturedWhiteContainer = this.add.container(centerX + CAPTURED_PIECE_OFFSET_X, centerY + CAPTURED_PIECE_OFFSET_Y);

        this.blackMaterialText = this.add.text(centerX + MATERIAL_POINT_OFFSET_X, centerY - MATERIAL_POINT_OFFSET_Y, "").setOrigin(0, 0.5);
        this.whiteMaterialText = this.add.text(centerX + MATERIAL_POINT_OFFSET_X, centerY + MATERIAL_POINT_OFFSET_Y, "").setOrigin(0, 0.5);
    }

}