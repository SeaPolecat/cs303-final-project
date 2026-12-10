// by Wayne

"use client";
import styled from "styled-components";
import {useState} from "react";
import {makeBoard} from "@/lib/board";
import {Piece} from "@/lib/types/piece";
import {Position} from "@/lib/types/position";
import {generateMoves} from "@/lib/moves";
import {Color} from "@/lib/enums/color";


const BoardDiv = styled.div`
    width: fit-content;
    display: grid;
    place-items: center;
    grid-template-columns: repeat(8, 1fr);
    margin: auto;
    color: re;
`;


const StyledSquare = styled.button<{$pos: Position, $legal: boolean}>`
    width: 90px;
    height: 90px;
    text-align: center;
    
    background-color: ${(props) =>
        props.$legal ? "red"
        : (props.$pos.x % 2 === 0 && props.$pos.y % 2 === 0) || (props.$pos.x % 2 === 1 && props.$pos.y % 2 == 1) ? "lightgray"
        : "darkgray"
    };
    
    &:hover {
        opacity: 0.67;
    }
`;


const PieceIcon = styled.h1<{$piece: Piece}>`
    color: ${(props => props.$piece.color === Color.WHITE ? "white" : "black")};
`;


export default function Board() {
    const [board, setBoard] = useState<Piece[][]>(makeBoard());
    const [moves, setMoves] = useState<Position[]>([]);
    const [turn, setTurn] = useState<string>("W");

    return (
        <BoardDiv>{
            board.map((row, y) =>
                row.map((piece, x) =>

                    <StyledSquare
                        key={String(x) + String(y)}
                        onClick={() => setMoves(generateMoves(piece, {x: x, y: y}))}
                        $pos={{x: x, y: y}}
                        $legal={moves.some((move) => move.x === x && move.y === y)}
                    >
                        <PieceIcon $piece={piece}>{piece.kind}</PieceIcon>
                    </StyledSquare>
                )
            )
        }</BoardDiv>
    )
}