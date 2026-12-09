// export const dynamic = "force-dynamic";
// import { matchExists } from "@/db";
// import useState from "react";
//
//
// export default async function JoinMatch({
//    params,
//    }: {
//     params: Promise<{ match: string }>;
// }) {
//     /*
//     * Check if game exists (if not, then return to main page)
//     * Check if waiting for player to join
//     * Check whose turn it is
//     * Check whether game is over
//     */
//
//     const { match } = await params;
//
//     let x = false
//     x = await matchExists(match)
//     if (x) {
//
//     }else{
//         return (
//             <>
//                 <p>No match with name {match}</p>
//             </>
//         );
//     }
//
//     await goToMatch(match);
//
// }
//
//
//
// // Display either waiting for player, or the chess Board
//
