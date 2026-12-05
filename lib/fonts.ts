// Dice Chess · lib/fonts.ts
// Written by Siyu (front end). Fonts loaded with next/font.

import { Doto, Geist, Geist_Mono, Noto_Sans_Symbols_2 } from "next/font/google";

// Fonts loaded with next/font (the same way the Next.js starter does it)

// Thin grotesk for normal UI text
export const geist = Geist({
    subsets: ["latin"],
});

// Monospace for labels and small screen text
export const geistMono = Geist_Mono({
    subsets: ["latin"],
});

// Dot-matrix for the OLED screens
export const doto = Doto({
    subsets: ["latin"],
    weight: ["700", "900"],
});

// Chess piece symbols
export const symbols = Noto_Sans_Symbols_2({
    subsets: ["symbols"],
    weight: "400",
});
