// by Wayne

import {Piece} from "@/lib/types/piece";
import {Color} from "@/lib/enums/color";
import styled from "styled-components";


const StyledSquare = styled.div<{$x: number, $y: number}>`
    width: 90px;
    height: 90px;
    text-align: center;
    background-color: ${
        (props) => (props.$x % 2 === 0 && props.$y % 2 === 0) || (props.$x % 2 === 1 && props.$y % 2 == 1) ? "lightgray" : "darkgray"
    };
    
    &:hover {
        opacity: 0.67;
    }
`;


const PieceIcon = styled.h1<{$piece: Piece}>`
    color: ${(props => props.$piece.color === Color.WHITE ? "white" : "black")};
`;


export default function Square({piece, x, y}: {piece: Piece, x: number; y: number}) {
    return (
        <StyledSquare $x={x} $y={y}>
            <PieceIcon $piece={piece}>{piece.kind}</PieceIcon>
        </StyledSquare>
    )
}