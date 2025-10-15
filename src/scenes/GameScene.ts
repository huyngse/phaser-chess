import Phaser from "phaser";
import { Chess } from "chess.js";
import BoardRenderer from "../utils/BoardRenderer";
import SoundManager from "../audio/SoundManager";
import PieceInputManager from "../logic/PieceInputManager";
import { BotController, type BotConfig } from "../logic/BotController";
import { mutateBotConfig, randomPieceSquareTables } from "../constants/pieceSquareTable";

const SAVE_KEY = "bot_population_data_v1";

export default class GameScene extends Phaser.Scene {
    private chess!: Chess;
    private boardRenderer!: BoardRenderer;
    private soundManager!: SoundManager;
    private pieceInputManager!: PieceInputManager;

    private generation = 0;
    private populationSize = 10;
    private population: BotConfig[] = [];
    private scores: number[] = [];

    constructor() {
        super("GameScene");
    }

    create() {
        console.log("🎬 GameScene started!");
        this.soundManager = SoundManager.getInstance(this);
        this.soundManager.create();

        this.boardRenderer = new BoardRenderer(this);
        this.chess = new Chess();
        this.pieceInputManager = new PieceInputManager(
            this,
            this.chess,
            this.boardRenderer,
            this.soundManager,
            this.handleMoveComplete.bind(this)
        );

        // Load previous data or start fresh
        this.loadPopulation();
        this.runGeneration();

        this.game.events.on(Phaser.Core.Events.BLUR, () => {
            this.scene.resume();
        });
    }

    private renderBoard() {
        this.boardRenderer.clear();
        this.boardRenderer.drawTiles(() => { });
        this.boardRenderer.drawPieces(this.chess.board(), () => { });
    }

    /** 🌱 Create or load population */
    private loadPopulation() {
        const saved = localStorage.getItem(SAVE_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                this.population = parsed.population;
                this.generation = parsed.generation;
                console.log(`📂 Loaded Generation ${this.generation} from storage!`);
                return;
            } catch (err) {
                console.warn("⚠️ Failed to load saved data:", err);
            }
        }

        console.log("🌱 Creating new population of bots...");
        this.population = Array.from({ length: this.populationSize }, (_, i) => {
            const config = {
                pieceSquareTable: randomPieceSquareTables(),
                followTables: Math.random() * 4,
                followEvaluation: Math.random() * 4
            };
            console.log(`🤖 Bot ${i} created:`, config);
            return config;
        });
        this.generation = 0;
    }

    /** 💾 Save current population & generation */
    private savePopulation() {
        const data = {
            population: this.population,
            generation: this.generation
        };
        localStorage.setItem(SAVE_KEY, JSON.stringify(data));
        console.log(`💾 Saved Generation ${this.generation} to localStorage!`);
    }

    /** ⚔️ Run all bot matches for the generation */
    private async runGeneration() {
        this.generation++;
        console.log(`\n🌟 Starting Generation ${this.generation}`);
        this.scores = new Array(this.population.length).fill(0);

        const matches: [number, number][] = [];
        for (let i = 0; i < this.population.length; i++) {
            const opponent = Math.floor(Math.random() * this.population.length);
            if (i !== opponent) matches.push([i, opponent]);
        }

        console.log(`🎮 Total matches this generation: ${matches.length}`);

        for (const [i, j] of matches) {
            console.log(`\n🤜 Bot ${i} (White) vs Bot ${j} (Black) 🤛`);
            const result = await this.playMatch(this.population[i], this.population[j]);

            if (result === 1) {
                console.log(`🏁 Winner: Bot ${i} (White)`);
                this.scores[i] += 1;
            } else if (result === -1) {
                console.log(`🏁 Winner: Bot ${j} (Black)`);
                this.scores[j] += 1;
            } else {
                console.log(`🤝 Draw between Bot ${i} and Bot ${j}`);
                this.scores[i] += 0.5;
                this.scores[j] += 0.5;
            }
        }

        this.evolvePopulation();
        this.savePopulation();

        // Run next generation after short break
        this.time.delayedCall(1000, () => this.runGeneration());
    }

    private async playMatch(botAConfig: BotConfig, botBConfig: BotConfig): Promise<number> {
        return new Promise<number>((resolve) => {
            this.chess = new Chess();
            this.renderBoard();
    
            this.pieceInputManager = new PieceInputManager(
                this,
                this.chess,
                this.boardRenderer,
                this.soundManager,
                () => this.handleMoveComplete()
            );
    
            const botA = new BotController(this.chess, botAConfig);
            const botB = new BotController(this.chess, botBConfig);
    
            let moveCount = 0;
    
            const makeNextMove = () => {
                if (this.chess.isGameOver()) {
                    const result = this.getGameResult();
    
                    // 🌟 New: On draw, decide based on material
                    if (result === 0) {
                        const materialDiff = this.evaluateMaterial();
                        if (materialDiff > 0) {
                            console.log("🤝 Draw, but White has better material → White gets the point!");
                            resolve(1);
                            return;
                        } else if (materialDiff < 0) {
                            console.log("🤝 Draw, but Black has better material → Black gets the point!");
                            resolve(-1);
                            return;
                        }
                    }
    
                    console.log(`🏁 Game over after ${moveCount} moves. Result: ${result}`);
                    resolve(result);
                    return;
                }
    
                const currentBot = this.chess.turn() === "w" ? botA : botB;
                const color = this.chess.turn() === "w" ? "White" : "Black";
                const move = currentBot.getBestMove(2);
    
                if (!move) {
                    console.warn(`⚠️ ${color} bot couldn't find a move!`);
                    resolve(0);
                    return;
                }
    
                moveCount++;
    
                this.pieceInputManager["handleBotMove"](move);
                this.time.delayedCall(50, makeNextMove);
            };
    
            makeNextMove();
        });
    }

    private getGameResult(): number {
        if (this.chess.isCheckmate()) {
            const loser = this.chess.turn() === "w" ? "White" : "Black";
            console.log(`♟️ Checkmate! ${loser} loses.`);
            return this.chess.turn() === "w" ? -1 : 1;
        }
        console.log("😐 Draw (no checkmate).");
        return 0;
    }

    private evolvePopulation() {
        const scored = this.population.map((bot, i) => ({ bot, score: this.scores[i] }));
        scored.sort((a, b) => b.score - a.score);

        console.log("🏆 Top scores:", scored.slice(0, 3).map((s, i) => `#${i + 1}: ${s.score.toFixed(2)}`));

        const survivors = scored.slice(0, Math.ceil(this.populationSize / 2)).map(s => s.bot);
        console.log(`💪 Survivors selected (${survivors.length} bots).`);

        const newGen: BotConfig[] = [];

        for (let i = 0; i < this.populationSize; i++) {
            const parent = survivors[Math.floor(Math.random() * survivors.length)];
            const child = mutateBotConfig(parent);
            console.log(`🧬 Creating child ${i} from survivor...`);
            newGen.push(child);
        }

        this.population = newGen;
        console.log("✨ Evolution complete — new generation ready!");
    }

    private handleMoveComplete() {
        this.renderBoard();
    }

    private evaluateMaterial(): number {
        const pieceValues: Record<string, number> = {
            p: 1,
            n: 3,
            b: 3,
            r: 5,
            q: 9,
            k: 0
        };
    
        let score = 0;
        for (const row of this.chess.board()) {
            for (const piece of row) {
                if (!piece) continue;
                const value = pieceValues[piece.type];
                score += piece.color === "w" ? value : -value;
            }
        }
    
        // Positive = White better, Negative = Black better
        return score;
    }
}
