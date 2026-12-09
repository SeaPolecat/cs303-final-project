// by Wayne

"use client";
import styled from "styled-components";
import {useState} from "react";
import {board, makeBoard} from "@/lib/board";
import {Piece} from "@/lib/types/piece";
import {Position} from "@/lib/moves";
import Square from "@/app/components/Square";


const BoardDiv = styled.div`
    width: fit-content;
    display: grid;
    place-items: center;
    grid-template-columns: repeat(8, 1fr);
    margin: auto;
    color: re;
`;


export default function Board() {
    const [gameboard, setGameBoard] = useState<Piece[][]>(makeBoard());
    const [moves, setMoves] = useState<Position[]>([]);
    const [turn, setTurn] = useState<string>("W");

    return (
        <BoardDiv>{
            board.map((row, y) =>
                row.map((piece, x) =>
                    <Square key={''} piece={piece} x={x} y={y}>

                    </Square>
                )
            )
        }</BoardDiv>
    )
}