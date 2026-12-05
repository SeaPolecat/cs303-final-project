"use client";

// Dice Chess · components/game/DuelScreen.tsx
// Written by Siyu (front end). OLED dice duel animation and result.

import styled from "styled-components";
import Die, { DiceRow } from "@/components/Die";
import { OledBig, OledCode, OledFooter, OledLabel } from "@/components/ui";
import { Duel } from "@/lib/game";
import { colors } from "@/lib/theme";

/* Attacker dice | score | defender die */
const DuelRow = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 20px;
`;

/* Defender column is right aligned */
const DefenderSide = styled.div`
    text-align: right;
`;

/* Player name above their dice */
const SideName = styled(OledCode)`
    margin-bottom: 8px;
`;

/* Small explanation under the verdict */
const Hint = styled(OledCode)`
    margin-top: 6px;
`;

type DuelScreenProps = {
    duel: Duel;
    phase: "rolling" | "result";
    tick: number;                   // changes every 60 ms while rolling
    attackerName: string;
    defenderName: string;
};

// OLED content while a duel is being shown
export default function DuelScreen({ duel, phase, tick, attackerName, defenderName }: DuelScreenProps) {
    const rolling = phase === "rolling";

    // The attacker keeps the higher of their two dice
    const kept = Math.max(...duel.attackerDice);
    const keptIndex = duel.attackerDice.indexOf(kept);

    // Fake faces that keep changing while the dice "tumble"
    const randomFace = (i: number) => 1 + ((tick * 7 + i * 5) % 6);

    // Result text
    let verdict = "TIE · NOTHING MOVES";
    if (duel.winner === "attacker") {
        verdict = "CAPTURE HOLDS";
    } else if (duel.winner === "defender") {
        verdict = "ATTACK FAILS";
    }

    return (
        <>
            {/* Which squares are fighting */}
            <OledLabel $color={colors.oledInk}>
                DUEL&nbsp;&nbsp;{duel.from.toUpperCase()} × {duel.to.toUpperCase()}
            </OledLabel>

            <DuelRow>

                {/* Attacker: two dice, the lower one dims after the roll */}
                <div>
                    <SideName $color={colors.orange}>
                        {attackerName} · atk
                    </SideName>
                    <DiceRow>
                        {duel.attackerDice.map((face, i) => (
                            <Die
                                key={i}
                                face={rolling ? randomFace(i) : face}
                                color={colors.orange}
                                dim={!rolling && i !== keptIndex}
                            />
                        ))}
                    </DiceRow>
                </div>

                {/* Score */}
                <OledBig $size={84}>
                    {rolling ? "?:?" : `${kept}:${duel.defenderDice[0]}`}
                </OledBig>

                {/* Defender: one die */}
                <DefenderSide>
                    <SideName $color={colors.blue}>
                        {defenderName} · def
                    </SideName>
                    <Die face={rolling ? randomFace(9) : duel.defenderDice[0]} color={colors.blue} />
                </DefenderSide>

            </DuelRow>

            {/* Verdict */}
            <OledFooter>
                <OledBig $size={26} $color={duel.winner === "tie" ? undefined : colors.orange}>
                    {rolling ? "ROLLING…" : verdict}
                </OledBig>
                <Hint $color={colors.oledDim}>
                    attacker keeps the higher die · board updates now
                </Hint>
            </OledFooter>
        </>
    );
}
