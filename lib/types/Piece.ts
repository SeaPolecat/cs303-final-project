import {Rank} from "@/lib/enums/Rank";
import {Color} from "@/lib/enums/Color";


export type Piece = {
    kind: Rank,
    color: Color,
}