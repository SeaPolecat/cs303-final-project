// Dice Chess · lib/theme.ts
// Written by Siyu (front end). Design tokens: colours, timings, font stacks (from the Figma file).

import { doto, geist, geistMono, symbols } from "@/lib/fonts";

// Design values from the Figma "V2 · Device" page.
// Use them inside styled-components like this:  color: ${colors.ink};

// Colours
export const colors = {
    // Surfaces
    canvas: "#DADCDF",      // page background
    body: "#E9EAEC",        // device body
    cap: "#F5F5F6",         // key cap / light square
    capHover: "#FFFFFF",
    capPress: "#E1E2E5",
    squareDark: "#CFD2D6",  // dark square
    seam: "#1D1D1F",        // dark gaps between keys

    // Text and lines
    ink: "#1A1A1A",
    inkSoft: "#3A3A3C",
    mute: "#8D9096",
    hair: "#BFC2C7",        // thin borders
    disabled: "#C8CACE",

    // OLED screens
    oled: "#0A0A0B",
    oledInk: "#F2F2F2",
    oledDim: "#5C5F64",

    // Accents
    orange: "#FF5A1F",      // you / main action
    blue: "#3E9BF5",        // opponent
    green: "#22B866",       // legal move
    bad: "#E5432A",         // errors
};

// Transition timings
export const motion = {
    hover: "120ms ease-out",
    press: "80ms ease-out",
};

// Font stacks (loaded font first, then fallbacks)
export const fonts = {
    sans: `${geist.style.fontFamily}, system-ui, sans-serif`,
    mono: `${geistMono.style.fontFamily}, ui-monospace, monospace`,
    dot: `${doto.style.fontFamily}, ${geistMono.style.fontFamily}, monospace`,
    symbols: `${symbols.style.fontFamily}, "Segoe UI Symbol", serif`,
};
