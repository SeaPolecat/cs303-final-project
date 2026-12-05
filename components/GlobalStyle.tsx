"use client";

// Dice Chess · components/GlobalStyle.tsx
// Written by Siyu (front end). Global CSS (createGlobalStyle): reset, page background, focus ring.

import { createGlobalStyle } from "styled-components";
import { colors, fonts } from "@/lib/theme";

// Global styles for the whole app (createGlobalStyle from lecture).
// Colours and fonts come from lib/theme.ts.
//
// How to read the CSS selectors in this project:
//   &            = the styled component itself ("&:hover" = this component on hover)
//   :something   = pseudo-class: a STATE (:hover, :active, :focus, :disabled)
//   ::something  = pseudo-element: an EXTRA SHAPE drawn by CSS, no HTML needed
//                  (::before, ::after need `content: ""` to show up; ::placeholder)
//   .name        = a child element with className="name"
const GlobalStyle = createGlobalStyle`

    /* Remove browser margins and keep widths predictable */
    * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
    }

    /* Page background and default text */
    html,
    body {
        background-color: ${colors.canvas};
        color: ${colors.ink};
        font-family: ${fonts.sans};
        -webkit-font-smoothing: antialiased;
    }

    /* Links look like normal text unless a component styles them */
    a {
        color: inherit;
        text-decoration: none;
    }

    /* Buttons and inputs use the page font */
    button,
    input {
        color: inherit;
        font: inherit;
    }

    button {
        background: none;
        border: none;
        cursor: pointer;
    }

    button:disabled {   /* :disabled = turned off */
        cursor: not-allowed;
    }

    /* Keyboard focus: orange ring */
    :focus-visible {   /* :focus-visible = selected with the Tab key */
        outline: 2px solid ${colors.orange};
        outline-offset: 3px;
    }

    /* Respect "reduce motion": keep colour changes, drop movement */
    @media (prefers-reduced-motion: reduce) {
        * {
            animation: none !important;
            transition-property: background-color, color, border-color, opacity !important;
        }
    }
`;

export default GlobalStyle;
