export const ChessConfig = {
    board: {
        rows: 8,
        cols: 8,
        tileSize: 64,
        lightColor: 0xf0d9b5,
        darkColor: 0xb58863,
    },

    pieces: {
        scale: 0.8,
        spriteKeys: {
            white: {
                king: 'w-king',
                queen: 'w-queen',
                rook: 'w-rook',
                bishop: 'w-bishop',
                knight: 'w-knight',
                pawn: 'w-pawn'
            },
            black: {
                king: 'b-king',
                queen: 'b-queen',
                rook: 'b-rook',
                bishop: 'b-bishop',
                knight: 'b-knight',
                pawn: 'b-pawn'
            }
        }
    },

    ui: {
        highlightColor: 0xffff00, 
        moveIndicatorColor: 0x00ff00,
        fontStyle: {
            fontFamily: 'Arial',
            fontSize: '24px',
            color: '#000000'
        }
    }
}