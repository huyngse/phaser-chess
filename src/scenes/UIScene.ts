import Phaser from "phaser";
import { pieceNames } from "../constants/pieceNames";

const CAPTURED_PIECE_SIZE = 28;
const CAPTURED_PIECE_SPACING = 30;
const CAPTURED_PIECE_OFFSET_X = 275;
const CAPTURED_PIECE_OFFSET_Y = 240;
const MATERIAL_POINT_OFFSET_X = 290;
const MATERIAL_POINT_OFFSET_Y = 240;
const EVAL_BAR_WIDTH = 15;
const EVAL_BAR_HEIGHT = 512;
const EVAL_BAR_OFFSET_X = -270;
const EVAL_BAR_OUTLINE_WIDTH = 2;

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

    private evalBarBg!: Phaser.GameObjects.Rectangle;
    private evalBarFill!: Phaser.GameObjects.Rectangle;
    private evalBarOutline!: Phaser.GameObjects.Graphics;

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

    addCapturePiece(pieceType: string, capturingColor: string) {
        const container = capturingColor === "w" ? this.capturedWhiteContainer : this.capturedBlackContainer;
        const spriteKey = `${capturingColor === "w" ? "b" : "w"}-${pieceNames[pieceType]}`;

        const pieceImage = this.add.image(0, 0, spriteKey).setDisplaySize(CAPTURED_PIECE_SIZE, CAPTURED_PIECE_SIZE);
        const offsetY = container.list.length * CAPTURED_PIECE_SPACING;
        pieceImage.setPosition(0, capturingColor === "w" ? -offsetY : offsetY);
        container.add(pieceImage);
    }

    updateMaterialPoint(pieceType: string, capturingColor: string) {
        const value = pieceValues[pieceType] || 0;
        if (capturingColor === "w") {
            this.whiteMaterialPoint += value;
            this.whiteMaterialText.setText(this.whiteMaterialPoint === 0 ? "" : `${this.whiteMaterialPoint}+`);
        } else {
            this.blackMaterialPoint += value;
            this.blackMaterialText.setText(this.blackMaterialPoint === 0 ? "" : `${this.blackMaterialPoint}+`);
        }

        this.updateEvalBar();
    }

    private createUI() {
        const { centerX, centerY } = this.cameras.main;
        this.capturedBlackContainer = this.add.container(centerX + CAPTURED_PIECE_OFFSET_X, centerY - CAPTURED_PIECE_OFFSET_Y);
        this.capturedWhiteContainer = this.add.container(centerX + CAPTURED_PIECE_OFFSET_X, centerY + CAPTURED_PIECE_OFFSET_Y);

        this.blackMaterialText = this.add.text(centerX + MATERIAL_POINT_OFFSET_X, centerY - MATERIAL_POINT_OFFSET_Y, "").setOrigin(0, 0.5);
        this.whiteMaterialText = this.add.text(centerX + MATERIAL_POINT_OFFSET_X, centerY + MATERIAL_POINT_OFFSET_Y, "").setOrigin(0, 0.5);

        this.evalBarBg = this.add.rectangle(centerX + EVAL_BAR_OFFSET_X, centerY, EVAL_BAR_WIDTH, EVAL_BAR_HEIGHT, 0x555555).setOrigin(0.5, 0.5);
        this.evalBarFill = this.add.rectangle(this.evalBarBg.x, centerY + EVAL_BAR_HEIGHT / 2, EVAL_BAR_WIDTH, EVAL_BAR_HEIGHT / 2, 0xffffff).setOrigin(0.5, 1);

        this.evalBarOutline = this.add.graphics();
        this.evalBarOutline.lineStyle(EVAL_BAR_OUTLINE_WIDTH, 0xffffff, 1);
        this.evalBarOutline.strokeRect(
            centerX + EVAL_BAR_OFFSET_X - EVAL_BAR_WIDTH / 2,
            centerY - EVAL_BAR_HEIGHT / 2,
            EVAL_BAR_WIDTH,
            EVAL_BAR_HEIGHT
        );
    }

    private updateEvalBar() {
        const total = this.whiteMaterialPoint + this.blackMaterialPoint;

        const targetHeight = total === 0
            ? EVAL_BAR_HEIGHT / 2
            : EVAL_BAR_HEIGHT * (this.whiteMaterialPoint / total);

        this.tweens.killTweensOf(this.evalBarFill);

        this.tweens.add({
            targets: this.evalBarFill,
            displayHeight: targetHeight,
            duration: 500,
            ease: "Sine.easeInOut"
        })
    }
}