// // by Wayne
//
// "use client";
// import {Piece} from "@/lib/types/piece";
// import {Color} from "@/lib/enums/color";
// import styled from "styled-components";
// import {generateMoves} from "@/lib/moves";
// import {Position} from "@/lib/types/position";
// import {useState} from "react";
//
//
// const StyledSquare = styled.button<{$pos: Position, $legal: boolean}>`
//     width: 90px;
//     height: 90px;
//     text-align: center;
//
//     background-color: ${(props) =>
//         props.$legal ? "red"
//         : (props.$pos.x % 2 === 0 && props.$pos.y % 2 === 0) || (props.$pos.x % 2 === 1 && props.$pos.y % 2 == 1) ? "lightgray"
//         : "darkgray"
//     };
//
//     &:hover {
//         opacity: 0.67;
//     }
// `;
//
//
// const PieceIcon = styled.h1<{$piece: Piece}>`
//     color: ${(props => props.$piece.color === Color.WHITE ? "white" : "black")};
// `;
//
//
// export default function Square({piece, pos, legal}: {piece: Piece, pos: Position, legal: boolean}) {
//
//     return (
//         <StyledSquare
//             $pos={pos}
//             $legal={moves.includes(pos)}
//         >
//             <PieceIcon $piece={piece}>{piece.kind}</PieceIcon>
//         </StyledSquare>
//     )
// }