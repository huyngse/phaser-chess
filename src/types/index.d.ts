export type ChessPiece =
    | 'r' | 'n' | 'b' | 'q' | 'k' | 'p'  // black pieces
    | 'R' | 'N' | 'B' | 'Q' | 'K' | 'P'  // white pieces
    | '';                                  // empty square

export type ChessBoard = ChessPiece[][];