import { Chess } from "chess.js";
import { BotController } from "./BotController";

export interface BotMessage {
    fen: string;
    depth?: number;
}

self.onmessage = async (e: MessageEvent<BotMessage>) => {
    const { fen, depth = 2 } = e.data;

    const chess = new Chess(fen);
    const bot = new BotController(chess);
    const bestMove = bot.getBestMove(depth);

    self.postMessage(bestMove);
}