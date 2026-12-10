// by Yi Ji (Wayne) Wang

import {Rank} from "@/lib/enums/Rank";
import {Color} from "@/lib/enums/Color";


// a piece that has a rank and color
export type Piece = {
    rank: Rank,
    color: Color,
}