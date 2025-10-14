import Phaser from "phaser";
import SoundManager from "../audio/SoundManager";
import { soundConfig } from "../audio/soundConfig";
export default class GameOverScene extends Phaser.Scene {
    private winnterText!: Phaser.GameObjects.Text;
    private restartButton!: Phaser.GameObjects.Text;
    private soundManager!: SoundManager;

    constructor() {
        super("GameOverScene");
    }

    init(data: { winner: "w" | "b" | "draw" }) {
        this.data.set("winner", data.winner)
    }

    create() {
        this.soundManager = SoundManager.getInstance(this);
        this.soundManager.create();

        const { width, height } = this.scale;
        const winner = this.data.get("winner");

        this.add.rectangle(0, 0, width, height, 0x000000, 0.7).setOrigin(0);

        let message = "";
        if (winner == "draw") {
            message = "It's a Draw!";
        } else if (winner == "w") {
            message = "White Wins!";
        } else {
            message = "Black Wins";
        }

        this.winnterText = this.add.text(width / 2, height / 2 - 80, message, {
            fontSize: "48px",
            color: "#ffffff"
        }).setOrigin(0.5);

        this.restartButton = this.add.text(width / 2, height / 2 + 20, "Restart", {
            fontSize: "32px",
            color: "#ffffff"
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        this.restartButton

        this.restartButton.on("pointerup", () => {
            this.scene.stop("GameOverScene");
            this.scene.stop("GameScene");
            this.scene.stop("UIScene");
            this.scene.start("GameScene");
        })

        this.soundManager.play(soundConfig.soundKeys.gameOver);
    }
}